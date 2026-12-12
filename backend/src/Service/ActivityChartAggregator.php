<?php

namespace App\Service;

use ApiPlatform\Validator\Exception\ValidationException;
use App\ApiResource\ActivityChartPoint;
use App\Entity\User;
use App\Repository\ActivityRepository;
use Symfony\Component\Validator\ConstraintViolation;
use Symfony\Component\Validator\ConstraintViolationList;

/**
 * Agregacja miar aktywności do wykresów (dzień / tydzień / miesiąc) — wspólna dla wykresu jednej
 * i wielu zmiennych. Okresy bez aktywności są pomijane (luka na wykresie).
 */
final readonly class ActivityChartAggregator
{
    public function __construct(private ActivityRepository $activities)
    {
    }

    /**
     * Zakres wykresu; domyślnie 30 dni / 12 tygodni / 12 miesięcy do „to” (domyślnie dziś).
     *
     * @return array{\DateTimeImmutable, \DateTimeImmutable} początek i koniec zakresu (oba dni włącznie)
     */
    public function range(string $period, ?string $from, ?string $to): array
    {
        $toDay = new \DateTimeImmutable(($to ?? 'today').' 00:00:00');
        $fromDay = null !== $from
            ? new \DateTimeImmutable($from.' 00:00:00')
            : self::periodStart($toDay, $period)->modify(match ($period) {
                'week' => '-11 weeks',
                'month' => '-11 months',
                default => '-29 days',
            });

        self::assertOrderedRange($fromDay, $toDay, $to);

        return [$fromDay, $toDay];
    }

    /**
     * Punkty jednej miary jednej formy w zakresie [from, to] (dni włącznie).
     *
     * @param string $measure nazwa miary z ActivityChartPoint::MEASURES
     *
     * @return list<ActivityChartPoint>
     */
    public function points(User $user, int $exerciseTypeId, string $measure, string $period, \DateTimeImmutable $from, \DateTimeImmutable $to): array
    {
        $rows = $this->activities->findMeasureValues($user, $exerciseTypeId, $measure, $from, $to->modify('+1 day'));

        /** @var array<string, list<float>> $buckets */
        $buckets = [];
        foreach ($rows as $row) {
            $buckets[self::periodStart($row['date'], $period)->format('Y-m-d')][] = (float) $row['value'];
        }

        $average = 'avg' === ActivityChartPoint::MEASURES[$measure];
        $points = [];
        foreach ($buckets as $start => $values) {
            $sum = array_sum($values);
            $points[] = new ActivityChartPoint($start, round($average ? $sum / \count($values) : $sum, 2), \count($values));
        }

        return $points;
    }

    /** Początek okresu zawierającego datę: dzień, poniedziałek tygodnia, 1. dzień miesiąca albo roku. */
    public static function periodStart(\DateTimeImmutable $date, string $period): \DateTimeImmutable
    {
        $day = $date->setTime(0, 0);

        return match ($period) {
            'week' => $day->modify(\sprintf('-%d days', (int) $day->format('N') - 1)),
            'month' => $day->modify('first day of this month'),
            'year' => $day->setDate((int) $day->format('Y'), 1, 1),
            default => $day,
        };
    }

    /** WF-9.3: data początkowa nie może być późniejsza niż końcowa → 422. */
    public static function assertOrderedRange(\DateTimeImmutable $from, \DateTimeImmutable $to, ?string $invalidValue): void
    {
        if ($to < $from) {
            throw new ValidationException(new ConstraintViolationList([
                new ConstraintViolation('Data „do” nie może być wcześniejsza niż data „od”.', null, [], null, 'to', $invalidValue),
            ]));
        }
    }
}
