<?php

namespace App\Tests\Api;

use App\Entity\Activity;
use App\Entity\ExerciseType;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

final class ActivityStatsTest extends WebTestCase
{
    use ResetDatabaseTrait;
    use CsrfTestTrait;

    private const PASSWORD = 'Haslo1234';

    private KernelBrowser $client;
    private int $runId;
    private int $bobTypeId;

    protected function setUp(): void
    {
        $this->client = self::createClient();
        $this->resetDatabase();
        self::getContainer()->get('cache.rate_limiter')->clear();

        $em = self::getContainer()->get(EntityManagerInterface::class);
        $alice = $this->createUser($em, 'ala@example.com');
        $bob = $this->createUser($em, 'bob@example.com');
        $run = (new ExerciseType())->setUser($alice)->setName('Bieganie')->setChartType('line');
        $bike = (new ExerciseType())->setUser($alice)->setName('Rower')->setChartType('line');
        $bobType = (new ExerciseType())->setUser($bob)->setName('Bieganie')->setChartType('line');
        foreach ([$run, $bike, $bobType] as $type) {
            $em->persist($type);
        }

        // Listopad 2026: 3 biegi (2 tego samego dnia) + 1 rower. Grudzień: 1 bieg. Październik: 1 bieg.
        $this->activity($em, $alice, $run, '2026-11-02 07:00', steps: 5000, kcal: '300.50', heartRate: 140);
        $this->activity($em, $alice, $run, '2026-11-02 18:00', steps: 3000, kcal: '200', heartRate: 160);
        $this->activity($em, $alice, $run, '2026-11-30 23:59', steps: 4000);
        $this->activity($em, $alice, $bike, '2026-11-10 09:00', kcal: '500', heartRate: 120);
        $this->activity($em, $alice, $run, '2026-12-01 00:00', steps: 1000);
        $this->activity($em, $alice, $run, '2026-10-31 23:59', steps: 7000);
        $this->activity($em, $bob, $bobType, '2026-11-05 09:00', steps: 88888);
        $em->flush();

        $this->runId = (int) $run->getId();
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

    private function activity(EntityManagerInterface $em, User $user, ExerciseType $type, string $date, ?int $steps = null, ?string $kcal = null, ?int $heartRate = null): void
    {
        $em->persist((new Activity())->setUser($user)->setExerciseType($type)->setDate(new \DateTimeImmutable($date))
            ->setSteps($steps)->setCaloriesBurned($kcal)->setHeartRate($heartRate));
    }

    /** @return array<mixed> */
    private function stats(array $query): array
    {
        $this->client->request('GET', '/api/activity_stats?'.http_build_query($query), server: ['HTTP_ACCEPT' => 'application/json']);

        return json_decode((string) $this->client->getResponse()->getContent(), true) ?? [];
    }

    public function testMonthStatistics(): void
    {
        $data = $this->stats(['period' => 'month', 'date' => '2026-11-15']);

        self::assertResponseIsSuccessful();
        self::assertSame('2026-11-01', $data['from']);
        self::assertSame('2026-11-30', $data['to']);
        self::assertNull($data['exerciseType']);
        self::assertSame(4, $data['count'], 'Granice miesiąca włącznie; inny użytkownik pominięty.');
        self::assertSame(3, $data['activeDays']);
        self::assertEquals(['sum' => 12000, 'avg' => 4000, 'max' => 5000, 'count' => 3], $data['measures']['steps']);
        self::assertEquals(['sum' => 1000.5, 'avg' => 333.5, 'max' => 500, 'count' => 3], $data['measures']['caloriesBurned']);
        self::assertEquals(['sum' => null, 'avg' => 140, 'max' => 160, 'count' => 3], $data['measures']['heartRate'], 'Tętna się nie sumuje.');
        self::assertEquals(['sum' => null, 'avg' => null, 'max' => null, 'count' => 0], $data['measures']['vo2Max']);
    }

    public function testFilterByExerciseType(): void
    {
        $data = $this->stats(['date' => '2026-11-15', 'exerciseType' => $this->runId]);

        self::assertSame($this->runId, $data['exerciseType']);
        self::assertSame(3, $data['count']);
        self::assertEquals(['sum' => 500.5, 'avg' => 250.25, 'max' => 300.5, 'count' => 2], $data['measures']['caloriesBurned']);
    }

    public function testWeekAndYearPeriods(): void
    {
        $week = $this->stats(['period' => 'week', 'date' => '2026-12-02']);
        self::assertSame(['2026-11-30', '2026-12-06', 2], [$week['from'], $week['to'], $week['count']], 'Tydzień od poniedziałku.');

        $year = $this->stats(['period' => 'year', 'date' => '2026-06-01']);
        self::assertSame(['2026-01-01', '2026-12-31', 6], [$year['from'], $year['to'], $year['count']]);
    }

    public function testCustomRange(): void
    {
        $data = $this->stats(['from' => '2026-10-31', 'to' => '2026-11-02', 'period' => 'year']);

        self::assertSame(['2026-10-31', '2026-11-02', 3], [$data['from'], $data['to'], $data['count']], 'from/to mają pierwszeństwo przed period.');
    }

    public function testEmptyRangeAndForeignExerciseType(): void
    {
        $data = $this->stats(['date' => '2026-11-15', 'exerciseType' => $this->bobTypeId]);

        self::assertResponseIsSuccessful();
        self::assertSame(0, $data['count']);
        self::assertSame(0, $data['activeDays']);
        self::assertEquals(['sum' => null, 'avg' => null, 'max' => null, 'count' => 0], $data['measures']['steps']);
    }

    public function testValidatesParameters(): void
    {
        $data = $this->stats(['period' => 'dekada', 'date' => 'wczoraj', 'exerciseType' => 'x']);
        self::assertResponseStatusCodeSame(422);
        self::assertEqualsCanonicalizing(['period', 'date', 'exerciseType'], array_column($data['violations'], 'propertyPath'));

        $data = $this->stats(['from' => '2026-12-05', 'to' => '2026-12-01']);
        self::assertResponseStatusCodeSame(422);
        self::assertSame(['to'], array_column($data['violations'], 'propertyPath'));
    }

    public function testRequiresLogin(): void
    {
        $this->client->request('POST', '/api/logout', server: $this->csrfHeader($this->client));
        $this->stats([]);

        self::assertResponseStatusCodeSame(401);
    }

    public function testJsonLdFormatUsedByFrontend(): void
    {
        $this->client->request('GET', '/api/activity_stats?date=2026-11-15', server: ['HTTP_ACCEPT' => 'application/ld+json']);

        self::assertResponseIsSuccessful();
        $data = json_decode((string) $this->client->getResponse()->getContent(), true);
        self::assertSame(4, $data['count']);
        self::assertSame(12000, (int) $data['measures']['steps']['sum']);
    }
}
