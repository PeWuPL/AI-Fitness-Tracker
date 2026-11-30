<?php

namespace App\DataFixtures;

use App\Entity\Activity;
use App\Entity\ExerciseType;
use App\Entity\User;
use App\Enum\AccountStatus;
use Doctrine\Bundle\FixturesBundle\Fixture;
use Doctrine\Persistence\ObjectManager;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

/**
 * Dane deweloperskie: `php bin/console doctrine:fixtures:load`.
 *
 * - demo@samozamykacz.local / Demo1234! — 4 formy ćwiczeń, ok. 60 dni aktywności
 * - drugi@samozamykacz.local / Demo1234! — osobny użytkownik do sprawdzania izolacji danych
 */
class AppFixtures extends Fixture
{
    public const PASSWORD = 'Demo1234!';
    private const DAYS = 60;

    public function __construct(private readonly UserPasswordHasherInterface $hasher)
    {
    }

    public function load(ObjectManager $manager): void
    {
        // Stałe ziarno: ten sam zestaw danych przy każdym załadowaniu tego samego dnia.
        // Daty liczone są od dzisiaj, więc z dnia na dzień zestaw się przesuwa.
        mt_srand(2026);

        $demo = $this->createUser($manager, 'demo@samozamykacz.local', 'Demo', 25, '75.00', '180.00');
        $run = $this->createType($manager, $demo, 'Bieg', 'km', 'line');
        $bike = $this->createType($manager, $demo, 'Rower', 'km', 'line');
        $swim = $this->createType($manager, $demo, 'Pływanie', 'm', 'bar');
        $gym = $this->createType($manager, $demo, 'Siłownia', 'min', 'bar');
        $demo->setFavoriteExerciseType($run);

        $today = new \DateTimeImmutable('today');
        for ($i = self::DAYS - 1; $i >= 0; --$i) {
            $date = $today->modify("-{$i} days");
            $weekday = (int) $date->format('N'); // 1 = poniedziałek

            if ($i % 2 === 0) {
                $km = mt_rand(30, 100) / 10;
                $this->createActivity($manager, $demo, $run, $date, $km, (int) ($km * 1300), $km * 65);
            }
            if (in_array($weekday, [3, 6], true)) {
                $km = mt_rand(100, 400) / 10;
                $this->createActivity($manager, $demo, $bike, $date, $km, null, $km * 25);
            }
            if ($weekday === 7) {
                $m = mt_rand(5, 20) * 100;
                $this->createActivity($manager, $demo, $swim, $date, $m, null, $m * 0.4);
            }
            if (in_array($weekday, [2, 4], true)) {
                $min = mt_rand(30, 90);
                $this->createActivity($manager, $demo, $gym, $date, $min, null, $min * 6, 'Trening siłowy');
            }
        }

        $other = $this->createUser($manager, 'drugi@samozamykacz.local', 'Drugi', 30, '68.50', '172.00');
        $walk = $this->createType($manager, $other, 'Spacer', 'km', 'line');
        $other->setFavoriteExerciseType($walk);
        for ($i = 6; $i >= 0; --$i) {
            $km = mt_rand(20, 60) / 10;
            $this->createActivity($manager, $other, $walk, $today->modify("-{$i} days"), $km, (int) ($km * 1400), $km * 50);
        }

        $manager->flush();
    }

    private function createUser(ObjectManager $manager, string $email, string $firstName, int $age, string $weight, string $height): User
    {
        $user = (new User())
            ->setEmail($email)
            ->setFirstName($firstName)
            ->setAge($age)
            ->setWeight($weight)
            ->setHeight($height)
            ->setAccountStatus(AccountStatus::Active);
        $user->setPassword($this->hasher->hashPassword($user, self::PASSWORD));
        $manager->persist($user);

        return $user;
    }

    private function createType(ObjectManager $manager, User $user, string $name, string $unit, string $chartType): ExerciseType
    {
        $type = (new ExerciseType())->setUser($user)->setName($name)->setUnit($unit)->setChartType($chartType);
        $manager->persist($type);

        return $type;
    }

    private function createActivity(
        ObjectManager $manager,
        User $user,
        ExerciseType $type,
        \DateTimeImmutable $date,
        float $value,
        ?int $steps,
        ?float $calories,
        ?string $note = null,
    ): void {
        $activity = (new Activity())
            ->setUser($user)
            ->setExerciseType($type)
            ->setDate($date)
            ->setValue(number_format($value, 2, '.', ''))
            ->setSteps($steps)
            ->setCaloriesBurned(null === $calories ? null : number_format($calories, 2, '.', ''))
            ->setNote($note);
        $manager->persist($activity);
    }
}
