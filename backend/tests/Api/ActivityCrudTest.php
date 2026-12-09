<?php

namespace App\Tests\Api;

use App\Entity\Activity;
use App\Entity\ExerciseType;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

final class ActivityCrudTest extends WebTestCase
{
    use ResetDatabaseTrait;
    use CsrfTestTrait;

    private const PASSWORD = 'Haslo1234';

    private KernelBrowser $client;
    private int $aliceTypeId;
    private int $bobTypeId;
    private int $bobActivityId;

    protected function setUp(): void
    {
        $this->client = self::createClient();
        $this->resetDatabase();
        self::getContainer()->get('cache.rate_limiter')->clear();

        $em = self::getContainer()->get(EntityManagerInterface::class);
        $alice = $this->createUser($em, 'ala@example.com');
        $bob = $this->createUser($em, 'bob@example.com');
        $aliceType = (new ExerciseType())->setUser($alice)->setName('Bieganie')->setChartType('line');
        $bobType = (new ExerciseType())->setUser($bob)->setName('Rower')->setChartType('line');
        $bobActivity = (new Activity())->setUser($bob)->setExerciseType($bobType)
            ->setDate(new \DateTimeImmutable('-1 day'))->setSteps(500);
        foreach ([$aliceType, $bobType, $bobActivity] as $entity) {
            $em->persist($entity);
        }
        $em->flush();

        $this->aliceTypeId = (int) $aliceType->getId();
        $this->bobTypeId = (int) $bobType->getId();
        $this->bobActivityId = (int) $bobActivity->getId();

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

    /** @return array<string, mixed> */
    private function send(string $method, string $uri, ?array $body = null): array
    {
        $contentType = 'PATCH' === $method ? 'application/merge-patch+json' : 'application/json';
        $headers = [
            'CONTENT_TYPE' => $contentType,
            'HTTP_ACCEPT' => 'application/json',
            'HTTP_ACCEPT_LANGUAGE' => 'pl',
        ];
        if (!\in_array($method, ['GET', 'HEAD', 'OPTIONS'], true)) {
            $headers += $this->csrfHeader($this->client);
        }
        $this->client->request($method, $uri, server: $headers, content: null === $body ? null : json_encode($body, JSON_THROW_ON_ERROR));

        return json_decode((string) $this->client->getResponse()->getContent(), true) ?? [];
    }

    /** @return array<string, mixed> */
    private function createActivity(array $overrides = []): array
    {
        return $this->send('POST', '/api/activities', $overrides + [
            'exerciseType' => '/api/exercise_types/'.$this->aliceTypeId,
            'date' => '2026-12-01T07:30',
            'title' => 'Poranny bieg',
            'distanceKm' => '5.2',
            'steps' => 6800,
        ]);
    }

    /** @param array<string, mixed> $response @return list<string> */
    private function violationPaths(array $response): array
    {
        return array_column($response['violations'] ?? [], 'propertyPath');
    }

    public function testCreateSetsOwnerFromToken(): void
    {
        $data = $this->createActivity();

        self::assertResponseStatusCodeSame(201);
        self::assertSame('Poranny bieg', $data['title']);
        self::assertSame('2026-12-01T07:30', $data['date']);
        self::assertSame(6800, $data['steps']);

        $activity = self::getContainer()->get(EntityManagerInterface::class)->find(Activity::class, $data['id']);
        self::assertSame('ala@example.com', $activity?->getUser()?->getEmail());
    }

    public function testClientCannotChooseOwner(): void
    {
        $data = $this->createActivity(['user' => '/api/users/2']);

        self::assertResponseStatusCodeSame(201);
        $activity = self::getContainer()->get(EntityManagerInterface::class)->find(Activity::class, $data['id']);
        self::assertSame('ala@example.com', $activity?->getUser()?->getEmail());
    }

    public function testCreateValidatesInput(): void
    {
        $data = $this->createActivity([
            'date' => (new \DateTimeImmutable('+2 days'))->format('Y-m-d\TH:i'),
            'distanceKm' => null,
            'steps' => null,
        ]);

        self::assertResponseStatusCodeSame(422);
        self::assertEqualsCanonicalizing(['date', ''], $this->violationPaths($data), 'Data z przyszłości i brak miary.');
    }

    public function testCreateRejectsNonLocalOrImpossibleDate(): void
    {
        foreach (['2026-11-30T23:30:00.000Z', '2026-11-30T23:30+01:00', '2026-02-30T10:00', '2026-12-01', 'now'] as $date) {
            $data = $this->createActivity(['date' => $date]);

            self::assertResponseStatusCodeSame(422, $date);
            self::assertSame(['date'], $this->violationPaths($data), $date);
        }
    }

    public function testCreateRejectsTooBigMeasure(): void
    {
        $data = $this->createActivity(['heartRate' => 400]);

        self::assertResponseStatusCodeSame(422);
        self::assertSame(['heartRate'], $this->violationPaths($data));
    }

    public function testCreateRejectsOtherUsersExerciseType(): void
    {
        $this->createActivity(['exerciseType' => '/api/exercise_types/'.$this->bobTypeId]);

        self::assertResponseStatusCodeSame(400);
        self::assertSame(0, self::getContainer()->get(EntityManagerInterface::class)
            ->getRepository(Activity::class)->count(['title' => 'Poranny bieg']));
    }

    public function testPatchUpdatesOnlyGivenFields(): void
    {
        $id = $this->createActivity()['id'];

        $data = $this->send('PATCH', "/api/activities/$id", ['steps' => 7000, 'title' => '']);

        self::assertResponseIsSuccessful();
        self::assertSame(7000, $data['steps']);
        self::assertNull($data['title'] ?? null);
        self::assertEquals(5.2, (float) $data['distanceKm'], 'Pole spoza PATCH bez zmian.');
    }

    public function testPatchValidates(): void
    {
        $id = $this->createActivity()['id'];

        $data = $this->send('PATCH', "/api/activities/$id", ['steps' => -5]);

        self::assertResponseStatusCodeSame(422);
        self::assertSame(['steps'], $this->violationPaths($data));
    }

    public function testDeleteOwnActivity(): void
    {
        $id = $this->createActivity()['id'];

        $this->send('DELETE', "/api/activities/$id");
        self::assertResponseStatusCodeSame(204);

        $this->send('GET', "/api/activities/$id");
        self::assertResponseStatusCodeSame(404);
    }

    public function testCannotModifyOtherUsersActivity(): void
    {
        $this->send('PATCH', "/api/activities/{$this->bobActivityId}", ['steps' => 1]);
        self::assertResponseStatusCodeSame(404);

        $this->send('DELETE', "/api/activities/{$this->bobActivityId}");
        self::assertResponseStatusCodeSame(404);

        $bobActivity = self::getContainer()->get(EntityManagerInterface::class)->find(Activity::class, $this->bobActivityId);
        self::assertSame(500, $bobActivity?->getSteps());
    }
}
