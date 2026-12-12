<?php

namespace App\Tests\Api;

use App\ApiResource\ActivityChartPoint;
use App\Entity\Activity;
use App\Entity\ExerciseType;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

final class ActivityChartTest extends WebTestCase
{
    use ResetDatabaseTrait;
    use CsrfTestTrait;

    private const PASSWORD = 'Haslo1234';

    private KernelBrowser $client;
    private int $runId;
    private int $bikeId;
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

        // Alicja, bieganie: pn 2026-11-23 (2 razy), śr 2026-11-25, pn 2026-11-30, 2026-12-02 (bez tętna).
        $this->activity($em, $alice, $run, '2026-11-23 07:00', 5000, 140);
        $this->activity($em, $alice, $run, '2026-11-23 18:00', 3000, 160);
        $this->activity($em, $alice, $run, '2026-11-25 07:00', 4000, 150);
        $this->activity($em, $alice, $run, '2026-11-30 07:00', 6000, 170);
        $this->activity($em, $alice, $run, '2026-12-02 07:00', 1000, null);
        // Inna forma i inny użytkownik — nie mogą wpaść do wyniku.
        $this->activity($em, $alice, $bike, '2026-11-23 09:00', 99999, 120);
        $this->activity($em, $bob, $bobType, '2026-11-23 09:00', 88888, 130);
        $em->flush();

        $this->runId = (int) $run->getId();
        $this->bikeId = (int) $bike->getId();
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

    private function activity(EntityManagerInterface $em, User $user, ExerciseType $type, string $date, int $steps, ?int $heartRate): void
    {
        $em->persist((new Activity())->setUser($user)->setExerciseType($type)
            ->setDate(new \DateTimeImmutable($date))->setSteps($steps)->setHeartRate($heartRate));
    }

    /** @return array<mixed> */
    private function chart(array $query): array
    {
        $this->client->request('GET', '/api/activity_chart?'.http_build_query($query), server: [
            'HTTP_ACCEPT' => 'application/json',
        ]);

        return json_decode((string) $this->client->getResponse()->getContent(), true) ?? [];
    }

    /** @param array<string, mixed> $query */
    private function range(array $query): array
    {
        return $this->chart($query + ['exerciseType' => $this->runId, 'from' => '2026-11-01', 'to' => '2026-12-31']);
    }

    public function testSumsPerDay(): void
    {
        $data = $this->range(['measure' => 'steps']);

        self::assertResponseIsSuccessful();
        self::assertEquals([
            ['period' => '2026-11-23', 'value' => 8000, 'count' => 2],
            ['period' => '2026-11-25', 'value' => 4000, 'count' => 1],
            ['period' => '2026-11-30', 'value' => 6000, 'count' => 1],
            ['period' => '2026-12-02', 'value' => 1000, 'count' => 1],
        ], $data);
    }

    public function testWeeksStartOnMonday(): void
    {
        $data = $this->range(['measure' => 'steps', 'period' => 'week']);

        self::assertEquals([
            ['period' => '2026-11-23', 'value' => 12000, 'count' => 3],
            ['period' => '2026-11-30', 'value' => 7000, 'count' => 2],
        ], $data);
    }

    public function testAveragesHeartRateAndSkipsActivitiesWithoutMeasure(): void
    {
        $data = $this->range(['measure' => 'heartRate', 'period' => 'month']);

        self::assertEquals([
            ['period' => '2026-11-01', 'value' => 155, 'count' => 4],
        ], $data, 'Średnia 140/160/150/170; aktywność bez tętna pominięta.');
    }

    public function testDateRangeIsInclusive(): void
    {
        $data = $this->chart(['exerciseType' => $this->runId, 'measure' => 'steps', 'from' => '2026-11-25', 'to' => '2026-11-30']);

        self::assertSame(['2026-11-25', '2026-11-30'], array_column($data, 'period'));
    }

    public function testOtherUsersExerciseTypeGivesEmptyChart(): void
    {
        $data = $this->chart(['exerciseType' => $this->bobTypeId, 'measure' => 'steps', 'from' => '2026-11-01', 'to' => '2026-12-31']);

        self::assertResponseIsSuccessful();
        self::assertSame([], $data);
    }

    public function testValidatesParameters(): void
    {
        $data = $this->chart(['measure' => 'tetno', 'period' => 'rok']);
        self::assertResponseStatusCodeSame(422);
        self::assertEqualsCanonicalizing(['exerciseType', 'measure', 'period'], array_column($data['violations'], 'propertyPath'));

        $data = $this->range(['measure' => 'steps', 'from' => '2026-12-05', 'to' => '2026-12-01']);
        self::assertResponseStatusCodeSame(422);
        self::assertSame(['to'], array_column($data['violations'], 'propertyPath'));
    }

    public function testRequiresLogin(): void
    {
        $this->client->request('POST', '/api/logout', server: $this->csrfHeader($this->client));
        $this->range(['measure' => 'steps']);

        self::assertResponseStatusCodeSame(401);
    }

    public function testMeasureListsAreConsistent(): void
    {
        self::assertSame(array_keys(ActivityChartPoint::MEASURES), ActivityChartPoint::MEASURE_NAMES);
    }

    /** @return array<mixed> */
    private function series(array $query): array
    {
        $this->client->request('GET', '/api/activity_chart_series?'.http_build_query($query + ['from' => '2026-11-01', 'to' => '2026-12-31']), server: [
            'HTTP_ACCEPT' => 'application/json',
        ]);

        return json_decode((string) $this->client->getResponse()->getContent(), true) ?? [];
    }

    public function testSeriesForSeveralExerciseTypesAndMeasures(): void
    {
        $data = $this->series([
            'exerciseTypes' => $this->runId.','.$this->bikeId,
            'measures' => 'steps,heartRate',
            'period' => 'month',
        ]);

        self::assertResponseIsSuccessful();
        // Formy alfabetycznie (Bieganie, Rower), w każdej miary w kolejności z zapytania.
        self::assertSame([
            $this->runId.':steps', $this->runId.':heartRate', $this->bikeId.':steps', $this->bikeId.':heartRate',
        ], array_column($data, 'key'));
        self::assertSame(['Bieganie', 'Bieganie', 'Rower', 'Rower'], array_column($data, 'exerciseTypeName'));
        self::assertSame(['sum', 'avg', 'sum', 'avg'], array_column($data, 'aggregation'));
        self::assertEquals([
            ['period' => '2026-11-01', 'value' => 18000, 'count' => 4],
            ['period' => '2026-12-01', 'value' => 1000, 'count' => 1],
        ], $data[0]['points']);
        self::assertEquals([['period' => '2026-11-01', 'value' => 155, 'count' => 4]], $data[1]['points']);
        self::assertEquals([['period' => '2026-11-01', 'value' => 99999, 'count' => 1]], $data[2]['points']);
    }

    public function testSeriesPointsMatchSingleChart(): void
    {
        $series = $this->series(['exerciseTypes' => (string) $this->runId, 'measures' => 'steps', 'period' => 'week']);
        $single = $this->range(['measure' => 'steps', 'period' => 'week']);

        self::assertCount(1, $series);
        self::assertEquals($single, $series[0]['points']);
    }

    public function testSeriesDefaultsToAllOwnExerciseTypesAndSkipsForeignOnes(): void
    {
        self::assertSame(['Bieganie', 'Rower'], array_column($this->series(['measures' => 'steps']), 'exerciseTypeName'));

        $data = $this->series(['exerciseTypes' => $this->bobTypeId.','.$this->bikeId.',999999', 'measures' => 'steps']);
        self::assertResponseIsSuccessful();
        self::assertSame([$this->bikeId.':steps'], array_column($data, 'key'), 'Cudza i nieistniejąca forma pominięte.');
    }

    public function testSeriesValidatesParameters(): void
    {
        $data = $this->series(['exerciseTypes' => '1,abc', 'measures' => 'steps,tetno', 'period' => 'rok']);
        self::assertResponseStatusCodeSame(422);
        self::assertEqualsCanonicalizing(['exerciseTypes', 'measures', 'period'], array_column($data['violations'], 'propertyPath'));

        $this->series(['exerciseTypes' => implode(',', range(1, 11)), 'measures' => 'steps']);
        self::assertResponseStatusCodeSame(422, 'Najwyżej 10 form.');

        $this->series([]);
        self::assertResponseStatusCodeSame(422, 'Miary są wymagane.');
    }

    public function testSeriesRequiresLogin(): void
    {
        $this->client->request('POST', '/api/logout', server: $this->csrfHeader($this->client));
        $this->series(['measures' => 'steps']);

        self::assertResponseStatusCodeSame(401);
    }

    public function testSeriesJsonLdFormatUsedByFrontend(): void
    {
        $this->client->request('GET', '/api/activity_chart_series?'.http_build_query([
            'exerciseTypes' => (string) $this->runId, 'measures' => 'steps', 'period' => 'month', 'from' => '2026-11-01', 'to' => '2026-12-31',
        ]), server: ['HTTP_ACCEPT' => 'application/ld+json']);

        self::assertResponseIsSuccessful();
        $data = json_decode((string) $this->client->getResponse()->getContent(), true);
        self::assertSame(1, $data['totalItems']);
        self::assertSame(['period' => '2026-11-01', 'value' => 18000, 'count' => 4], array_intersect_key($data['member'][0]['points'][0], ['period' => 0, 'value' => 0, 'count' => 0]));
    }
}
