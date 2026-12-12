<?php

namespace App\Tests\Api;

use App\Entity\ExerciseType;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

final class ProfileTest extends WebTestCase
{
    use ResetDatabaseTrait;
    use CsrfTestTrait;

    private const PASSWORD = 'Haslo1234';

    private KernelBrowser $client;
    private int $aliceTypeId;
    private int $bobTypeId;

    protected function setUp(): void
    {
        $this->client = self::createClient();
        $this->resetDatabase();
        self::getContainer()->get('cache.rate_limiter')->clear();

        $em = self::getContainer()->get(EntityManagerInterface::class);
        $alice = $this->createUser($em, 'ala@example.com')->setFirstName('Ala');
        $bob = $this->createUser($em, 'bob@example.com');
        $aliceType = (new ExerciseType())->setUser($alice)->setName('Bieganie')->setChartType('line');
        $bobType = (new ExerciseType())->setUser($bob)->setName('Rower')->setChartType('line');
        $em->persist($aliceType);
        $em->persist($bobType);
        $em->flush();
        $this->aliceTypeId = (int) $aliceType->getId();
        $this->bobTypeId = (int) $bobType->getId();

        $this->client->request('POST', '/api/login', server: [
            'CONTENT_TYPE' => 'application/json',
        ] + $this->csrfHeader($this->client),
            content: json_encode(['email' => 'ala@example.com', 'password' => self::PASSWORD], JSON_THROW_ON_ERROR));
        self::assertResponseIsSuccessful();
    }

    private function createUser(EntityManagerInterface $em, string $email): User
    {
        $user = (new User())->setEmail($email);
        $user->setPassword(self::getContainer()->get(UserPasswordHasherInterface::class)->hashPassword($user, self::PASSWORD));
        $em->persist($user);

        return $user;
    }

    /** @return array<mixed> */
    private function me(): array
    {
        $this->client->request('GET', '/api/me', server: ['HTTP_ACCEPT' => 'application/json']);

        return json_decode((string) $this->client->getResponse()->getContent(), true) ?? [];
    }

    /** @return array<mixed> */
    private function patch(array $body): array
    {
        $this->client->request('PATCH', '/api/me', server: [
            'CONTENT_TYPE' => 'application/merge-patch+json',
            'HTTP_ACCEPT' => 'application/json',
        ] + $this->csrfHeader($this->client), content: json_encode($body, JSON_THROW_ON_ERROR));

        return json_decode((string) $this->client->getResponse()->getContent(), true) ?? [];
    }

    public function testGetOwnProfile(): void
    {
        $data = $this->me();

        self::assertResponseIsSuccessful();
        self::assertSame('ala@example.com', $data['email']);
        self::assertSame('Ala', $data['firstName']);
        self::assertNull($data['favoriteExerciseType']);
        self::assertArrayHasKey('registrationDate', $data);
        self::assertArrayNotHasKey('password', $data);
        self::assertArrayNotHasKey('accountStatus', $data);
    }

    public function testUpdateProfileAndFavoriteExerciseType(): void
    {
        $data = $this->patch([
            'firstName' => 'Alicja',
            'age' => 30,
            'weight' => '62.5',
            'height' => '170',
            'favoriteExerciseType' => '/api/exercise_types/'.$this->aliceTypeId,
        ]);

        self::assertResponseIsSuccessful();
        self::assertSame('Alicja', $data['firstName']);
        self::assertSame(30, $data['age']);
        self::assertEquals(62.5, (float) $data['weight']);
        self::assertEquals(170, (float) $data['height']);
        self::assertSame(['id' => $this->aliceTypeId, 'name' => 'Bieganie'], $data['favoriteExerciseType']);

        // Zapisane w bazie; pola spoza PATCH bez zmian; null czyści wartość.
        $data = $this->patch(['age' => null, 'favoriteExerciseType' => null]);
        self::assertResponseIsSuccessful();
        self::assertNull($data['age']);
        self::assertNull($data['favoriteExerciseType']);
        self::assertSame('Alicja', $this->me()['firstName']);
    }

    public function testEmailAndPasswordAreNotWritable(): void
    {
        $this->patch(['email' => 'hacker@example.com', 'password' => 'x', 'accountStatus' => 'blocked']);

        self::assertResponseIsSuccessful();
        self::assertSame('ala@example.com', $this->me()['email']);
    }

    public function testValidation(): void
    {
        $data = $this->patch(['age' => 0, 'weight' => '1000', 'height' => '10', 'firstName' => str_repeat('a', 101)]);

        self::assertResponseStatusCodeSame(422);
        self::assertEqualsCanonicalizing(['age', 'weight', 'height', 'firstName'], array_column($data['violations'], 'propertyPath'));
    }

    public function testCannotChooseOtherUsersExerciseTypeAsFavorite(): void
    {
        $this->patch(['favoriteExerciseType' => '/api/exercise_types/'.$this->bobTypeId]);

        self::assertResponseStatusCodeSame(400);
        self::assertNull($this->me()['favoriteExerciseType']);
    }

    public function testRequiresLogin(): void
    {
        $this->client->request('POST', '/api/logout', server: $this->csrfHeader($this->client));
        $this->me();
        self::assertResponseStatusCodeSame(401);

        $this->patch(['firstName' => 'X']);
        self::assertResponseStatusCodeSame(401);
    }

    public function testJsonLdFormatUsedByFrontend(): void
    {
        $this->client->request('GET', '/api/me', server: ['HTTP_ACCEPT' => 'application/ld+json']);

        self::assertResponseIsSuccessful();
        $data = json_decode((string) $this->client->getResponse()->getContent(), true);
        self::assertSame('/api/me', $data['@id']);
        self::assertSame('ala@example.com', $data['email']);
    }
}
