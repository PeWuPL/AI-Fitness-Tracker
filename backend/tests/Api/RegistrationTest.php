<?php

namespace App\Tests\Api;

use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Tools\SchemaTool;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class RegistrationTest extends WebTestCase
{
    private KernelBrowser $client;

    protected function setUp(): void
    {
        $this->client = self::createClient();
        $em = self::getContainer()->get(EntityManagerInterface::class);
        $em->getConfiguration()->setUseSchemaEditorApi(true);
        $tool = new SchemaTool($em);
        $metadata = $em->getMetadataFactory()->getAllMetadata();
        $tool->dropSchema($metadata);
        $tool->createSchema($metadata);
    }

    /** @return array<string, mixed> zdekodowana odpowiedź JSON */
    private function register(array $overrides = [], string $lang = 'pl'): array
    {
        $this->client->request('POST', '/api/register', server: [
            'CONTENT_TYPE' => 'application/ld+json',
            'HTTP_ACCEPT' => 'application/ld+json',
            'HTTP_ACCEPT_LANGUAGE' => $lang,
        ], content: json_encode($overrides + [
                'email' => 'nowy@example.com',
                'password' => 'Haslo1234',
                'repeatPassword' => 'Haslo1234',
                'firstName' => 'Ala',
                'privacyPolicyAccepted' => true,
            ], JSON_THROW_ON_ERROR));

        return json_decode((string) $this->client->getResponse()->getContent(), true) ?? [];
    }

    /** @return array<string, string> propertyPath => message */
    private function violations(array $response): array
    {
        $out = [];
        foreach ($response['violations'] ?? [] as $v) {
            $out[$v['propertyPath']] = $v['message'];
        }

        return $out;
    }

    public function testRegistersUserWithHashedPassword(): void
    {
        $response = $this->register(['email' => '  Nowy@Example.COM ']);

        self::assertResponseStatusCodeSame(201);
        $data = $response;
        self::assertSame('nowy@example.com', $data['email']);
        self::assertSame('Ala', $data['firstName']);
        self::assertArrayNotHasKey('password', $data);
        self::assertArrayNotHasKey('repeatPassword', $data);

        $user = self::getContainer()->get(EntityManagerInterface::class)
            ->getRepository(User::class)->findOneBy(['email' => 'nowy@example.com']);
        self::assertNotNull($user);
        self::assertNotSame('Haslo1234', $user->getPassword());
        self::assertTrue(password_verify('Haslo1234', (string) $user->getPassword()));
    }

    public function testFirstNameIsOptional(): void
    {
        $this->register(['firstName' => null]);
        self::assertResponseStatusCodeSame(201);
    }

    public function testRejectsShortPassword(): void
    {
        $response = $this->register(['password' => 'krotkie', 'repeatPassword' => 'krotkie']);

        self::assertResponseStatusCodeSame(422);
        self::assertSame('Hasło musi mieć co najmniej 8 znaków.', $this->violations($response)['password'] ?? null);
    }

    public function testRejectsPasswordMismatch(): void
    {
        $response = $this->register(['repeatPassword' => 'Inne12345']);

        self::assertResponseStatusCodeSame(422);
        self::assertSame('Hasła się różnią.', $this->violations($response)['repeatPassword'] ?? null);
    }

    public function testRejectsMissingPrivacyConsent(): void
    {
        $response = $this->register(['privacyPolicyAccepted' => false], 'en');

        self::assertResponseStatusCodeSame(422);
        self::assertSame('You must accept the privacy policy.', $this->violations($response)['privacyPolicyAccepted'] ?? null);
    }

    public function testRejectsInvalidEmail(): void
    {
        $response = $this->register(['email' => 'to-nie-email']);

        self::assertResponseStatusCodeSame(422);
        self::assertArrayHasKey('email', $this->violations($response));
    }

    public function testRejectsTakenEmailCaseInsensitive(): void
    {
        $this->register();
        self::assertResponseStatusCodeSame(201);

        $response = $this->register(['email' => 'NOWY@example.com']);

        self::assertResponseStatusCodeSame(422);
        self::assertSame('Konto z tym adresem e-mail już istnieje.', $this->violations($response)['email'] ?? null);
    }
}
