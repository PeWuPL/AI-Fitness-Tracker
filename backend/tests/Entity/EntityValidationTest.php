<?php

namespace App\Tests\Entity;

use App\Entity\Activity;
use App\Entity\ExerciseType;
use App\Entity\RefreshToken;
use App\Entity\User;
use App\Enum\AccountStatus;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Tools\SchemaTool;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Validator\Validator\ValidatorInterface;

final class EntityValidationTest extends KernelTestCase
{
    private ValidatorInterface $validator;
    private EntityManagerInterface $em;

    protected function setUp(): void
    {
        self::bootKernel();
        $this->validator = self::getContainer()->get(ValidatorInterface::class);
        $this->em = self::getContainer()->get(EntityManagerInterface::class);

        $schemaTool = new SchemaTool($this->em);
        $metadata = $this->em->getMetadataFactory()->getAllMetadata();
        $schemaTool->dropSchema($metadata);
        $schemaTool->createSchema($metadata);
    }

    public function testNewUserIsActive(): void
    {
        self::assertSame(AccountStatus::Active, (new User())->getAccountStatus());
    }

    public function testActivityRejectsAnotherUsersExerciseType(): void
    {
        $owner = $this->user('a@example.com');
        $other = $this->user('b@example.com');
        $type = $this->exerciseType($other, 'Bieganie');

        $activity = (new Activity())
            ->setUser($owner)
            ->setExerciseType($type)
            ->setDate(new \DateTimeImmutable('2026-11-30 07:30'))
            ->setDistanceKm('5');

        $violations = $this->validator->validate($activity);
        self::assertCount(1, $violations);
        self::assertSame('exerciseType', $violations[0]->getPropertyPath());

        $activity->setExerciseType($this->exerciseType($owner, 'Pływanie'));
        self::assertCount(0, $this->validator->validate($activity));
    }

    public function testActivityRequiresAtLeastOneMeasure(): void
    {
        $user = $this->user('a@example.com');
        $activity = (new Activity())
            ->setUser($user)
            ->setExerciseType($this->exerciseType($user, 'Bieganie'))
            ->setDate(new \DateTimeImmutable('2026-11-30 07:30'))
            ->setTitle('Bez miar');

        $violations = $this->validator->validate($activity);
        self::assertCount(1, $violations);
        self::assertSame('', $violations[0]->getPropertyPath());

        $activity->setHeartRate(140);
        self::assertCount(0, $this->validator->validate($activity));
    }

    public function testActivityRejectsFutureDateAndNegativeMeasure(): void
    {
        $user = $this->user('a@example.com');
        $activity = (new Activity())
            ->setUser($user)
            ->setExerciseType($this->exerciseType($user, 'Bieganie'))
            ->setDate(new \DateTimeImmutable('+1 hour'))
            ->setSteps(-1);

        $paths = array_map(fn ($v) => $v->getPropertyPath(), iterator_to_array($this->validator->validate($activity)));
        self::assertEqualsCanonicalizing(['date', 'steps'], $paths);
    }

    /** @return iterable<string, array{string, int|string, int|string}> pole, wartość graniczna, wartość za duża */
    public static function measureLimits(): iterable
    {
        yield 'dystans 1000 km' => ['distanceKm', '1000', '1000.01'];
        yield 'czas 24 h' => ['durationSeconds', 86400, 86401];
        yield 'tempo 60 min/km' => ['paceSecondsPerKm', 3600, 3601];
        yield 'tętno 250 bpm' => ['heartRate', 250, 251];
        yield 'VO2 max 100' => ['vo2Max', '100', '100.1'];
        yield 'kroki 200 000' => ['steps', 200000, 200001];
        yield 'kalorie 20 000 kcal' => ['caloriesBurned', '20000', '20000.01'];
    }

    #[\PHPUnit\Framework\Attributes\DataProvider('measureLimits')]
    public function testActivityMeasureUpperLimit(string $field, int|string $max, int|string $tooBig): void
    {
        $user = $this->user('a@example.com');
        $activity = (new Activity())
            ->setUser($user)
            ->setExerciseType($this->exerciseType($user, 'Bieganie'))
            ->setDate(new \DateTimeImmutable('2026-11-30 07:30'));
        $setter = 'set'.ucfirst($field);

        $activity->$setter($max);
        self::assertCount(0, $this->validator->validate($activity), "$field = $max powinno przejść");

        $activity->$setter($tooBig);
        $paths = array_map(fn ($v) => $v->getPropertyPath(), iterator_to_array($this->validator->validate($activity)));
        self::assertSame([$field], $paths);
    }

    public function testCaloriesPer1000Steps(): void
    {
        $activity = (new Activity())->setCaloriesBurned('645')->setSteps(10420);
        self::assertSame(61.9, $activity->getCaloriesPer1000Steps());

        self::assertNull($activity->setSteps(0)->getCaloriesPer1000Steps());
        self::assertNull($activity->setSteps(1000)->setCaloriesBurned(null)->getCaloriesPer1000Steps());
    }

    public function testBlankTitleIsStoredAsNull(): void
    {
        self::assertNull((new Activity())->setTitle('   ')->getTitle());
        self::assertSame('Bieg', (new Activity())->setTitle(' Bieg ')->getTitle());
    }

    public function testFavoriteExerciseTypeMustBeOwn(): void
    {
        $owner = $this->user('a@example.com');
        $other = $this->user('b@example.com');

        $owner->setFavoriteExerciseType($this->exerciseType($other, 'Bieganie'));
        $paths = array_map(fn ($v) => $v->getPropertyPath(), iterator_to_array($this->validator->validate($owner)));
        self::assertContains('favoriteExerciseType', $paths);

        $owner->setFavoriteExerciseType($this->exerciseType($owner, 'Bieganie'));
        $paths = array_map(fn ($v) => $v->getPropertyPath(), iterator_to_array($this->validator->validate($owner)));
        self::assertNotContains('favoriteExerciseType', $paths);
    }

    public function testExerciseTypeNameIsUniquePerUserIgnoringCase(): void
    {
        $user = $this->user('a@example.com');
        $this->em->persist($user);
        $this->em->persist($this->exerciseType($user, 'Bieganie'));
        $this->em->flush();

        $duplicate = $this->exerciseType($user, '  bieganie ');
        self::assertSame('bieganie', $duplicate->getName());
        self::assertCount(1, $this->validator->validate($duplicate));
    }

    public function testRefreshTokenExpiry(): void
    {
        $token = new RefreshToken($this->user('a@example.com'), 'hash', new \DateTimeImmutable('2026-12-01'));
        self::assertFalse($token->isExpired(new \DateTimeImmutable('2026-11-30')));
        self::assertTrue($token->isExpired(new \DateTimeImmutable('2026-12-02')));
    }

    private function user(string $email): User
    {
        return (new User())->setEmail($email)->setPassword('x');
    }

    private function exerciseType(User $user, string $name): ExerciseType
    {
        return (new ExerciseType())->setUser($user)->setName($name)->setChartType('line');
    }
}
