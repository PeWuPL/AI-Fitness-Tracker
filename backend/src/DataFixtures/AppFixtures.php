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
 *
 * Miary są losowe (WF-7.5 dopuszcza dane demonstracyjne), ale spójne: tempo = czas / dystans.
 */
class AppFixtures extends Fixture
{
    public const PASSWORD = 'Demo1234!';
    private const DAYS = 60;

    private \DateTimeImmutable $now;

    public function __construct(private readonly UserPasswordHasherInterface $hasher)
    {
    }

    public function load(ObjectManager $manager): void
    {
        // Stałe ziarno: ten sam zestaw danych przy każdym załadowaniu tego samego dnia.
        // Daty liczone są od dzisiaj, więc z dnia na dzień zestaw się przesuwa.
        mt_srand(2026);
        $this->now = new \DateTimeImmutable();

        $demo = $this->createUser($manager, 'demo@samozamykacz.local', 'Demo', 25, '75.00', '180.00');
        $run = $this->createType($manager, $demo, 'Bieg', 'line');
        $bike = $this->createType($manager, $demo, 'Rower', 'line');
        $swim = $this->createType($manager, $demo, 'Pływanie', 'bar');
        $gym = $this->createType($manager, $demo, 'Siłownia', 'bar');
        $demo->setFavoriteExerciseType($run);

        $today = new \DateTimeImmutable('today');
        for ($i = self::DAYS - 1; $i >= 0; --$i) {
            $day = $today->modify("-{$i} days");
            $weekday = (int) $day->format('N'); // 1 = poniedziałek

            if ($i % 2 === 0) {
                $km = mt_rand(30, 100) / 10;
                $pace = mt_rand(300, 390); // 5:00–6:30 min/km
                $this->createActivity($manager, $demo, $run, $this->at($day, mt_rand(6, 8)), [
                    'title' => 'Poranny bieg',
                    'distanceKm' => $km,
                    'durationSeconds' => (int) round($km * $pace),
                    'paceSecondsPerKm' => $pace,
                    'heartRate' => mt_rand(140, 170),
                    'vo2Max' => mt_rand(440, 480) / 10,
                    'steps' => (int) ($km * 1300),
                    'calories' => $km * 65,
                ]);
            }
            if (in_array($weekday, [3, 6], true)) {
                $km = mt_rand(100, 400) / 10;
                $pace = mt_rand(120, 180); // 20–30 km/h
                $this->createActivity($manager, $demo, $bike, $this->at($day, mt_rand(15, 17)), [
                    'distanceKm' => $km,
                    'durationSeconds' => (int) round($km * $pace),
                    'paceSecondsPerKm' => $pace,
                    'heartRate' => mt_rand(120, 150),
                    'calories' => $km * 25,
                ]);
            }
            if ($weekday === 7) {
                $m = mt_rand(5, 20) * 100;
                $this->createActivity($manager, $demo, $swim, $this->at($day, 10), [
                    'title' => 'Basen',
                    'distanceKm' => $m / 1000,
                    'durationSeconds' => $m * 2, // ok. 2:00 / 100 m
                    'calories' => $m * 0.4,
                ]);
            }
            if (in_array($weekday, [2, 4], true)) {
                $min = mt_rand(30, 90);
                $this->createActivity($manager, $demo, $gym, $this->at($day, 19), [
                    'title' => 'Trening siłowy',
                    'durationSeconds' => $min * 60,
                    'heartRate' => mt_rand(100, 130),
                    'calories' => $min * 6,
                ]);
            }
        }

        $other = $this->createUser($manager, 'drugi@samozamykacz.local', 'Drugi', 30, '68.50', '172.00');
        $walk = $this->createType($manager, $other, 'Spacer', 'line');
        $other->setFavoriteExerciseType($walk);
        for ($i = 6; $i >= 0; --$i) {
            $km = mt_rand(20, 60) / 10;
            $this->createActivity($manager, $other, $walk, $this->at($today->modify("-{$i} days"), 12), [
                'distanceKm' => $km,
                'durationSeconds' => (int) round($km * 720),
                'steps' => (int) ($km * 1400),
                'calories' => $km * 50,
            ]);
        }

        $manager->flush();
    }

    /** Godzina rozpoczęcia z losową minutą; nigdy w przyszłości (WF-7.7). */
    private function at(\DateTimeImmutable $day, int $hour): \DateTimeImmutable
    {
        $start = $day->setTime($hour, mt_rand(0, 11) * 5);

        return $start > $this->now ? $this->now->setTime((int) $this->now->format('H'), 0) : $start;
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

    private function createType(ObjectManager $manager, User $user, string $name, string $chartType): ExerciseType
    {
        $type = (new ExerciseType())->setUser($user)->setName($name)->setChartType($chartType);
        $manager->persist($type);

        return $type;
    }

    /**
     * @param array{title?: string, distanceKm?: float, durationSeconds?: int, paceSecondsPerKm?: int,
     *              heartRate?: int, vo2Max?: float, steps?: int, calories?: float} $m
     */
    private function createActivity(ObjectManager $manager, User $user, ExerciseType $type, \DateTimeImmutable $start, array $m): void
    {
        $decimal = static fn (?float $v, int $scale = 2): ?string => null === $v ? null : number_format($v, $scale, '.', '');

        $activity = (new Activity())
            ->setUser($user)
            ->setExerciseType($type)
            ->setDate($start)
            ->setTitle($m['title'] ?? null)
            ->setDistanceKm($decimal($m['distanceKm'] ?? null))
            ->setDurationSeconds($m['durationSeconds'] ?? null)
            ->setPaceSecondsPerKm($m['paceSecondsPerKm'] ?? null)
            ->setHeartRate($m['heartRate'] ?? null)
            ->setVo2Max($decimal($m['vo2Max'] ?? null, 1))
            ->setSteps($m['steps'] ?? null)
            ->setCaloriesBurned($decimal($m['calories'] ?? null));
        $manager->persist($activity);
    }
}
