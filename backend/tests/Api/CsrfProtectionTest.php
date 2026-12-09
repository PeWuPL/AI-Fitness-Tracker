<?php

namespace App\Tests\Api;

use App\Entity\Activity;
use App\Entity\ExerciseType;
use App\Entity\User;
use App\EventListener\CsrfProtectionListener;
use App\Security\CsrfTokenService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\BrowserKit\Cookie as BrowserKitCookie;
use Symfony\Component\HttpFoundation\Cookie;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

/** Testy bezstanowej ochrony CSRF (SameSite + double-submit cookie z HMAC) na endpointach API. */
final class CsrfProtectionTest extends WebTestCase
{
    use ResetDatabaseTrait;
    use CsrfTestTrait;

    private const PASSWORD = 'Haslo1234';

    private KernelBrowser $client;
    private int $typeId;
    private int $activityId;

    protected function setUp(): void
    {
        $this->client = self::createClient();
        $this->resetDatabase();
        self::getContainer()->get('cache.rate_limiter')->clear();

        $em = self::getContainer()->get(EntityManagerInterface::class);
        $user = (new User())->setEmail('ala@example.com');
        $user->setPassword(self::getContainer()->get(UserPasswordHasherInterface::class)->hashPassword($user, self::PASSWORD));
        $type = (new ExerciseType())->setUser($user)->setName('Bieganie')->setChartType('line');
        $activity = (new Activity())->setUser($user)->setExerciseType($type)
            ->setDate(new \DateTimeImmutable('-1 day'))->setSteps(1000);

        foreach ([$user, $type, $activity] as $entity) {
            $em->persist($entity);
        }
        $em->flush();

        $this->typeId = (int) $type->getId();
        $this->activityId = (int) $activity->getId();
    }

    private function loginWithCsrf(): void
    {
        $this->client->request('POST', '/api/login', server: [
            'CONTENT_TYPE' => 'application/json',
        ] + $this->csrfHeader($this->client), content: json_encode([
            'email' => 'ala@example.com',
            'password' => self::PASSWORD,
        ], JSON_THROW_ON_ERROR));

        self::assertResponseIsSuccessful();
    }

    public function testCsrfEndpointSetsReadableSameSiteCookieAndDisablesCache(): void
    {
        $this->client->request('GET', '/api/csrf-token');

        self::assertResponseIsSuccessful();
        $response = $this->client->getResponse();
        $body = json_decode((string) $response->getContent(), true, flags: JSON_THROW_ON_ERROR);
        self::assertArrayHasKey('csrfToken', $body);
        self::assertStringContainsString('no-store', (string) $response->headers->get('Cache-Control'));

        $cookie = null;
        foreach ($response->headers->getCookies() as $item) {
            if (CsrfTokenService::COOKIE_NAME === $item->getName()) {
                $cookie = $item;
                break;
            }
        }

        self::assertNotNull($cookie);
        self::assertSame($body['csrfToken'], $cookie->getValue());
        self::assertFalse($cookie->isHttpOnly());
        self::assertSame(Cookie::SAMESITE_LAX, $cookie->getSameSite());
        self::assertFalse($cookie->isSecure(), 'Lokalnie po HTTP ciasteczko nie ma flagi Secure.');
    }

    public function testCsrfEndpointSetsSecureFlagOverHttps(): void
    {
        $this->client->request('GET', '/api/csrf-token', server: ['HTTPS' => 'on']);

        self::assertResponseIsSuccessful();
        $cookie = null;
        foreach ($this->client->getResponse()->headers->getCookies() as $item) {
            if (CsrfTokenService::COOKIE_NAME === $item->getName()) {
                $cookie = $item;
                break;
            }
        }

        self::assertNotNull($cookie);
        self::assertTrue($cookie->isSecure());
    }

    public function testSafeMethodsDoNotRequireCsrfToken(): void
    {
        $this->client->request('GET', '/api/docs', server: ['HTTP_ACCEPT' => 'application/vnd.openapi+json']);
        self::assertResponseIsSuccessful();

        $this->loginWithCsrf();
        $this->client->request('GET', '/api/activities', server: ['HTTP_ACCEPT' => 'application/json']);
        self::assertResponseIsSuccessful();
    }

    public function testRejectsMutatingRequestsWithoutHeaderEvenWhenCookiePresent(): void
    {
        $this->loginWithCsrf();

        // Ciasteczka XSRF-TOKEN i BEARER są w CookieJar, ale brak nagłówka X-CSRF-Token (symulacja ataku CSRF).
        // Jawny Accept-Language: pl, bo KernelBrowser domyślnie wysyła en-us,en;q=0.5.
        $this->client->request('POST', '/api/activities', server: [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_ACCEPT' => 'application/json',
            'HTTP_ACCEPT_LANGUAGE' => 'pl',
        ], content: json_encode([
            'exerciseType' => '/api/exercise_types/'.$this->typeId,
            'date' => '2026-12-01T08:00',
            'steps' => 5000,
        ], JSON_THROW_ON_ERROR));
        self::assertResponseStatusCodeSame(403);
        $error = json_decode((string) $this->client->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame(CsrfProtectionListener::ERROR_TYPE, $error['type'] ?? null);
        self::assertSame('Nieprawidłowy lub brakujący token CSRF.', $error['detail']);

        $this->client->request('PATCH', '/api/activities/'.$this->activityId, server: [
            'CONTENT_TYPE' => 'application/merge-patch+json',
            'HTTP_ACCEPT' => 'application/json',
            'HTTP_ACCEPT_LANGUAGE' => 'en',
        ], content: json_encode(['steps' => 9999], JSON_THROW_ON_ERROR));
        self::assertResponseStatusCodeSame(403);
        $enError = json_decode((string) $this->client->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame(CsrfProtectionListener::ERROR_TYPE, $enError['type'] ?? null);
        self::assertSame('Invalid or missing CSRF token.', $enError['detail']);

        $this->client->request('DELETE', '/api/activities/'.$this->activityId);
        self::assertResponseStatusCodeSame(403);

        $this->client->request('POST', '/api/logout');
        self::assertResponseStatusCodeSame(403);

        // Żadna z odrzuconych mutacji nie mogła zmodyfikować stanu w bazie ani unieważnić sesji.
        $em = self::getContainer()->get(EntityManagerInterface::class);
        self::assertSame(1, $em->getRepository(Activity::class)->count([]));
        self::assertSame(1000, $em->find(Activity::class, $this->activityId)?->getSteps());
        self::assertNotNull($this->client->getCookieJar()->get('BEARER'));
    }

    public function testRejectsLoginAndRegisterWithoutCsrfToken(): void
    {
        $this->client->request('POST', '/api/login', server: [
            'CONTENT_TYPE' => 'application/json',
        ], content: json_encode([
            'email' => 'ala@example.com',
            'password' => self::PASSWORD,
        ], JSON_THROW_ON_ERROR));
        self::assertResponseStatusCodeSame(403);

        $this->client->request('POST', '/api/register', server: [
            'CONTENT_TYPE' => 'application/ld+json',
            'HTTP_ACCEPT' => 'application/ld+json',
        ], content: json_encode([
            'email' => 'nowy@example.com',
            'password' => 'Haslo1234',
            'repeatPassword' => 'Haslo1234',
            'privacyPolicyAccepted' => true,
        ], JSON_THROW_ON_ERROR));
        self::assertResponseStatusCodeSame(403);
    }

    public function testRejectsMissingCookieMismatchedHeaderAndForgedHmac(): void
    {
        $service = self::getContainer()->get(CsrfTokenService::class);
        $validToken = $service->generateToken();

        // 1. Nagłówek bez ciasteczka XSRF-TOKEN.
        $this->client->request('POST', '/api/logout', server: ['HTTP_X_CSRF_TOKEN' => $validToken]);
        self::assertResponseStatusCodeSame(403);

        // 2. Niezgodne wartości w ciasteczku i nagłówku.
        $this->csrfToken($this->client);
        $this->client->request('POST', '/api/logout', server: ['HTTP_X_CSRF_TOKEN' => $service->generateToken()]);
        self::assertResponseStatusCodeSame(403);

        // 3. Zgodna para cookie + header, ale bez poprawnego podpisu HMAC z APP_SECRET.
        $forged = str_repeat('a', 64).'.'.str_repeat('b', 64);
        $this->client->getCookieJar()->set(new BrowserKitCookie(CsrfTokenService::COOKIE_NAME, $forged));
        $this->client->request('POST', '/api/logout', server: ['HTTP_X_CSRF_TOKEN' => $forged]);
        self::assertResponseStatusCodeSame(403);
    }

    public function testAllowsMutationsWithValidDoubleSubmitToken(): void
    {
        $this->loginWithCsrf();

        $this->client->request('POST', '/api/activities', server: [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_ACCEPT' => 'application/json',
        ] + $this->csrfHeader($this->client), content: json_encode([
            'exerciseType' => '/api/exercise_types/'.$this->typeId,
            'date' => '2026-12-01T08:00',
            'steps' => 5000,
        ], JSON_THROW_ON_ERROR));
        self::assertResponseStatusCodeSame(201);

        $this->client->request('POST', '/api/logout', server: $this->csrfHeader($this->client));
        self::assertResponseStatusCodeSame(204);
    }

    public function testCsrfEndpointSucceedsWithInvalidOrBlocklistedBearerCookie(): void
    {
        // 1. Niepoprawny lub wygasły token BEARER nie może blokować pobrania tokena CSRF przed ponownym logowaniem.
        $this->client->getCookieJar()->set(new BrowserKitCookie('BEARER', 'invalid.jwt.token'));
        $this->client->request('GET', '/api/csrf-token');
        self::assertResponseIsSuccessful();
        self::assertNotNull($this->client->getCookieJar()->get(CsrfTokenService::COOKIE_NAME));

        // 2. Wylogowany (zablokowany na blocklist) token BEARER również nie może zwracać 401 na /api/csrf-token.
        $this->client->getCookieJar()->expire('BEARER');
        $this->loginWithCsrf();
        $blocklistedBearer = $this->client->getCookieJar()->get('BEARER')?->getValue();
        self::assertNotNull($blocklistedBearer);

        $this->client->request('POST', '/api/logout', server: $this->csrfHeader($this->client));
        self::assertResponseStatusCodeSame(204);

        $this->client->getCookieJar()->set(new BrowserKitCookie('BEARER', $blocklistedBearer));
        $this->client->getCookieJar()->expire(CsrfTokenService::COOKIE_NAME);
        $this->client->request('GET', '/api/csrf-token');
        self::assertResponseIsSuccessful();
        self::assertNotNull($this->client->getCookieJar()->get(CsrfTokenService::COOKIE_NAME));
    }
}
