<?php

namespace App\Tests\Api;

use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\HttpFoundation\Cookie;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

final class LoginTest extends WebTestCase
{
    use ResetDatabaseTrait;
    use CsrfTestTrait;

    private const PASSWORD = 'Haslo1234';

    private KernelBrowser $client;

    protected function setUp(): void
    {
        $this->client = self::createClient();
        $this->resetDatabase();
        // Licznik nieudanych prób jest w cache — zerowany przed każdym testem.
        self::getContainer()->get('cache.rate_limiter')->clear();

        $em = self::getContainer()->get(EntityManagerInterface::class);
        $user = (new User())->setEmail('ala@example.com');
        $user->setPassword(self::getContainer()->get(UserPasswordHasherInterface::class)->hashPassword($user, self::PASSWORD));
        $em->persist($user);
        $em->flush();
    }

    /** @return array<string, mixed> */
    private function login(string $email, string $password, string $lang = 'pl', array $headers = []): array
    {
        $this->client->request('POST', '/api/login', server: [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_ACCEPT_LANGUAGE' => $lang,
        ] + $this->csrfHeader($this->client) + $headers, content: json_encode(['email' => $email, 'password' => $password], JSON_THROW_ON_ERROR));

        return json_decode((string) $this->client->getResponse()->getContent(), true) ?? [];
    }

    private function bearerCookie(): ?Cookie
    {
        foreach ($this->client->getResponse()->headers->getCookies() as $cookie) {
            if ('BEARER' === $cookie->getName()) {
                return $cookie;
            }
        }

        return null;
    }

    public function testLoginSetsHttpOnlyJwtCookie(): void
    {
        $data = $this->login('ala@example.com', self::PASSWORD);

        self::assertResponseIsSuccessful();
        $cookie = $this->bearerCookie();
        self::assertNotNull($cookie);
        self::assertTrue($cookie->isHttpOnly());
        self::assertSame(Cookie::SAMESITE_LAX, $cookie->getSameSite());
        self::assertCount(3, explode('.', (string) $cookie->getValue()), 'Ciasteczko zawiera JWT.');
        self::assertArrayNotHasKey('token', $data, 'Token tylko w ciasteczku, nie w treści.');
    }

    public function testEmailIsCaseInsensitive(): void
    {
        $this->login('  ALA@Example.com', self::PASSWORD);

        self::assertResponseIsSuccessful();
    }

    public function testWrongPasswordAndUnknownEmailGiveSameGenericMessage(): void
    {
        $wrongPassword = $this->login('ala@example.com', 'ZleHaslo1');
        self::assertResponseStatusCodeSame(401);
        $unknownEmail = $this->login('nie-ma@example.com', self::PASSWORD);
        self::assertResponseStatusCodeSame(401);

        self::assertSame('Nieprawidłowy e-mail lub hasło.', $wrongPassword['message']);
        self::assertSame($wrongPassword, $unknownEmail, 'Bez ujawniania, czy konto istnieje (WF-1.4).');
        self::assertNull($this->bearerCookie());
    }

    public function testBlocksAfterFiveFailedAttempts(): void
    {
        for ($i = 0; $i < 5; ++$i) {
            $this->login('ala@example.com', 'ZleHaslo1');
            self::assertResponseStatusCodeSame(401);
        }

        // Szósta próba — nawet z poprawnym hasłem — jest zablokowana.
        $data = $this->login('ala@example.com', self::PASSWORD);

        self::assertResponseStatusCodeSame(429);
        self::assertStringStartsWith('Zbyt wiele nieudanych prób logowania', $data['message']);
        self::assertNull($this->bearerCookie());
    }

    public function testForwardedForHeaderDoesNotBypassBlock(): void
    {
        for ($i = 0; $i < 5; ++$i) {
            $this->login('ala@example.com', 'ZleHaslo1', headers: ['HTTP_X_FORWARDED_FOR' => "9.9.9.$i"]);
            self::assertResponseStatusCodeSame(401);
        }

        $this->login('ala@example.com', self::PASSWORD, headers: ['HTTP_X_FORWARDED_FOR' => '9.9.9.100']);

        self::assertResponseStatusCodeSame(429);
    }
}
