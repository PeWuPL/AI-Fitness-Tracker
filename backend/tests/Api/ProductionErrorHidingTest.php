<?php

namespace App\Tests\Api;

use App\Entity\ExerciseType;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

/**
 * Testy trybu produkcyjnego (debug=false): brak śladów stosu, nagłówków X-Debug-* oraz nazw klas/SQL w odpowiedziach.
 */
final class ProductionErrorHidingTest extends WebTestCase
{
    use ResetDatabaseTrait;

    private const PASSWORD = 'Haslo1234';

    private KernelBrowser $client;
    private int $typeId;

    protected function setUp(): void
    {
        // env=test z debug=false: sprawdza produkcyjne ukrywanie błędów bez wymagania kluczy JWT z env=prod.
        $this->client = self::createClient(['environment' => 'test', 'debug' => false]);
        $this->resetDatabase();
        self::getContainer()->get('cache.rate_limiter')->clear();

        $em = self::getContainer()->get(EntityManagerInterface::class);
        $user = (new User())->setEmail('ala@example.com');
        $user->setPassword(self::getContainer()->get(UserPasswordHasherInterface::class)->hashPassword($user, self::PASSWORD));
        $type = (new ExerciseType())->setUser($user)->setName('Bieganie')->setChartType('line');
        $em->persist($user);
        $em->persist($type);
        $em->flush();

        $this->typeId = (int) $type->getId();
    }

    /** @return array<string, string> Dodaje X-CSRF-Token, jeśli ochrona CSRF jest aktywna na gałęzi. */
    private function optionalCsrfHeader(): array
    {
        $cookie = $this->client->getCookieJar()->get('XSRF-TOKEN');
        if (null !== $cookie && '' !== $cookie->getValue()) {
            return ['HTTP_X_CSRF_TOKEN' => $cookie->getValue()];
        }

        $this->client->request('GET', '/api/csrf-token');
        if (200 === $this->client->getResponse()->getStatusCode()) {
            $token = $this->client->getCookieJar()->get('XSRF-TOKEN')?->getValue();
            if (null !== $token && '' !== $token) {
                return ['HTTP_X_CSRF_TOKEN' => $token];
            }
        }

        return [];
    }

    private function login(): void
    {
        $this->client->request('POST', '/api/login', server: [
            'CONTENT_TYPE' => 'application/json',
        ] + $this->optionalCsrfHeader(), content: json_encode([
            'email' => 'ala@example.com',
            'password' => self::PASSWORD,
        ], JSON_THROW_ON_ERROR));

        self::assertResponseIsSuccessful();
    }

    /** @param array<string, mixed> $body */
    private function assertNoSensitiveLeak(array $body, string $rawContent): void
    {
        foreach (['trace', 'file', 'line', 'class', 'previous'] as $forbiddenKey) {
            self::assertArrayNotHasKey($forbiddenKey, $body);
        }
        self::assertStringNotContainsString('App\\', $rawContent);
        self::assertStringNotContainsString('Symfony\\', $rawContent);
        self::assertStringNotContainsString('.php', $rawContent);
        self::assertNull($this->client->getResponse()->headers->get('X-Debug-Exception'));
        self::assertNull($this->client->getResponse()->headers->get('X-Debug-Exception-File'));
    }

    public function testUnknownApiRouteReturnsSanitized404WithoutTraceOrDebugHeaders(): void
    {
        $this->client->request('GET', '/api/nieistniejaca-trasa', server: [
            'HTTP_ACCEPT' => 'application/json',
            'HTTP_ACCEPT_LANGUAGE' => 'pl',
        ]);

        self::assertResponseStatusCodeSame(404);
        $raw = (string) $this->client->getResponse()->getContent();
        $data = json_decode($raw, true, flags: JSON_THROW_ON_ERROR);
        self::assertSame('Nie znaleziono', $data['title']);
        self::assertSame('Nie znaleziono zasobu.', $data['detail']);
        $this->assertNoSensitiveLeak($data, $raw);

        $this->client->request('GET', '/api/nieistniejaca-trasa', server: [
            'HTTP_ACCEPT' => 'application/json',
            'HTTP_ACCEPT_LANGUAGE' => 'en',
        ]);
        self::assertResponseStatusCodeSame(404);
        $enData = json_decode((string) $this->client->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame('Resource not found.', $enData['detail']);
    }

    public function testMethodNotAllowedReturnsSanitized405(): void
    {
        $this->client->request('GET', '/api/login', server: [
            'HTTP_ACCEPT' => 'application/json',
            'HTTP_ACCEPT_LANGUAGE' => 'pl',
        ]);

        self::assertResponseStatusCodeSame(405);
        $raw = (string) $this->client->getResponse()->getContent();
        $data = json_decode($raw, true, flags: JSON_THROW_ON_ERROR);
        self::assertSame('Niedozwolona metoda HTTP.', $data['detail']);
        $this->assertNoSensitiveLeak($data, $raw);
    }

    public function testBadRequest400HidesInternalSerializerAndIriDetails(): void
    {
        $this->login();

        // Niepoprawny JSON (400) — bez ujawniania szczegółów parsera.
        $this->client->request('POST', '/api/activities', server: [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_ACCEPT' => 'application/ld+json',
            'HTTP_ACCEPT_LANGUAGE' => 'pl',
        ] + $this->optionalCsrfHeader(), content: '{niepoprawny-json');

        self::assertResponseStatusCodeSame(400);
        $rawJsonError = (string) $this->client->getResponse()->getContent();
        $jsonError = json_decode($rawJsonError, true, flags: JSON_THROW_ON_ERROR);
        self::assertSame('Nieprawidłowe żądanie.', $jsonError['detail']);
        self::assertSame('Nieprawidłowe żądanie.', $jsonError['hydra:description'] ?? $jsonError['description'] ?? null);
        $this->assertNoSensitiveLeak($jsonError, $rawJsonError);

        // Nieistniejące IRI formy ćwiczeń (400) — bez ujawniania komunikatu ItemNotFoundException.
        $this->client->request('POST', '/api/activities', server: [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_ACCEPT' => 'application/json',
            'HTTP_ACCEPT_LANGUAGE' => 'pl',
        ] + $this->optionalCsrfHeader(), content: json_encode([
            'exerciseType' => '/api/exercise_types/999999',
            'date' => '2026-12-01T08:00',
            'steps' => 1000,
        ], JSON_THROW_ON_ERROR));

        self::assertResponseStatusCodeSame(400);
        $rawIriError = (string) $this->client->getResponse()->getContent();
        $iriError = json_decode($rawIriError, true, flags: JSON_THROW_ON_ERROR);
        self::assertSame('Nieprawidłowe żądanie.', $iriError['detail']);
        self::assertStringNotContainsString('/api/exercise_types/999999', $iriError['detail']);
        $this->assertNoSensitiveLeak($iriError, $rawIriError);
    }

    public function testValidation422StillExposesFieldViolationsInProd(): void
    {
        $this->login();

        $this->client->request('POST', '/api/activities', server: [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_ACCEPT' => 'application/json',
            'HTTP_ACCEPT_LANGUAGE' => 'pl',
        ] + $this->optionalCsrfHeader(), content: json_encode([
            'exerciseType' => '/api/exercise_types/'.$this->typeId,
            'date' => '2099-01-01T10:00',
        ], JSON_THROW_ON_ERROR));

        self::assertResponseStatusCodeSame(422);
        $data = json_decode((string) $this->client->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
        self::assertNotEmpty($data['violations'] ?? []);
    }

    public function testHtmlUnknownRouteDoesNotLeakStackTraceInProd(): void
    {
        $this->client->request('GET', '/nieistnieje', server: [
            'HTTP_ACCEPT' => 'text/html',
        ]);

        self::assertResponseStatusCodeSame(404);
        $content = (string) $this->client->getResponse()->getContent();
        self::assertStringNotContainsString('Stack Trace', $content);
        self::assertStringNotContainsString('Symfony\\Component', $content);
    }
}
