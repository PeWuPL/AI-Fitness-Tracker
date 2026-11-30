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
            ->setDate(new \DateTimeImmutable('2026-11-30'))
            ->setValue('5');

        $violations = $this->validator->validate($activity);
        self::assertCount(1, $violations);
        self::assertSame('exerciseType', $violations[0]->getPropertyPath());

        $activity->setExerciseType($this->exerciseType($owner, 'Pływanie'));
        self::assertCount(0, $this->validator->validate($activity));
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
        return (new ExerciseType())->setUser($user)->setName($name)->setUnit('km')->setChartType('line');
    }
}
