<?php

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProviderInterface;
use ApiPlatform\Validator\Exception\ValidationException;
use App\ApiResource\ActivityChartPoint;
use App\Entity\User;
use App\Repository\ActivityRepository;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\Validator\ConstraintViolation;
use Symfony\Component\Validator\ConstraintViolationList;

/**
 * Agreguje jedną miarę aktywności zalogowanego użytkownika w okresach (dzień / tydzień / miesiąc).
 * Okresy bez aktywności są pomijane (luka na wykresie). Cudza forma ćwiczenia → pusta lista.
 *
 * @implements ProviderInterface<ActivityChartPoint>
 */
final readonly class ActivityChartProvider implements ProviderInterface
{
    public function __construct(
        private ActivityRepository $activities,
        private Security $security,
    ) {
    }

    /** @return list<ActivityChartPoint> */
    public function provide(Operation $operation, array $uriVariables = [], array $context = []): array
    {
        $user = $this->security->getUser();
        if (!$user instanceof User) {
            return [];
        }

        // Brak parametru w zapytaniu = obiekt ParameterNotFound, nie null.
        $param = static function (string $name) use ($operation): ?string {
            $value = $operation->getParameters()?->get($name)?->getValue(null);

            return \is_string($value) && '' !== $value ? $value : null;
        };
        $measure = (string) $param('measure');
        $period = $param('period') ?? 'day';
        [$from, $to] = $this->range($period, $param('from'), $param('to'));

        $rows = $this->activities->findMeasureValues($user, (int) $param('exerciseType'), $measure, $from, $to->modify('+1 day'));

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

    /** @return array{\DateTimeImmutable, \DateTimeImmutable} początek i koniec zakresu (oba dni włącznie) */
    private function range(string $period, ?string $from, ?string $to): array
    {
        $toDay = new \DateTimeImmutable(($to ?? 'today').' 00:00:00');
        $fromDay = null !== $from
            ? new \DateTimeImmutable($from.' 00:00:00')
            : self::periodStart($toDay, $period)->modify(match ($period) {
                'week' => '-11 weeks',
                'month' => '-11 months',
                default => '-29 days',
            });

        if ($toDay < $fromDay) {
            throw new ValidationException(new ConstraintViolationList([
                new ConstraintViolation('Data „do” nie może być wcześniejsza niż data „od”.', null, [], null, 'to', $to),
            ]));
        }

        return [$fromDay, $toDay];
    }

    private static function periodStart(\DateTimeImmutable $date, string $period): \DateTimeImmutable
    {
        $day = $date->setTime(0, 0);

        return match ($period) {
            'week' => $day->modify(\sprintf('-%d days', (int) $day->format('N') - 1)),
            'month' => $day->modify('first day of this month'),
            default => $day,
        };
    }
}
