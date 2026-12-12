<?php

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProviderInterface;
use App\ApiResource\ActivityChartPoint;
use App\ApiResource\ActivityStats;
use App\Entity\User;
use App\Repository\ActivityRepository;
use App\Service\ActivityChartAggregator;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\HttpKernel\Exception\UnauthorizedHttpException;

/**
 * Statystyki aktywności zalogowanego użytkownika w okresie kalendarzowym albo zakresie własnym.
 * Cudza forma ćwiczenia → zerowe statystyki (jak pusty zakres).
 *
 * @implements ProviderInterface<ActivityStats>
 */
final readonly class ActivityStatsProvider implements ProviderInterface
{
    use QueryParameterTrait;

    public function __construct(
        private ActivityRepository $activities,
        private Security $security,
    ) {
    }

    public function provide(Operation $operation, array $uriVariables = [], array $context = []): ActivityStats
    {
        $user = $this->security->getUser();
        if (!$user instanceof User) {
            throw new UnauthorizedHttpException('Bearer');
        }

        [$from, $to] = $this->range($operation);
        $typeParam = self::queryParameter($operation, 'exerciseType');
        $exerciseType = null !== $typeParam ? (int) $typeParam : null;

        $row = $this->activities->aggregateStats($user, $exerciseType, $from, $to->modify('+1 day'));

        $measures = [];
        foreach (ActivityChartPoint::MEASURES as $measure => $aggregation) {
            $count = (int) $row[$measure.'_count'];
            $measures[$measure] = [
                'sum' => 'sum' === $aggregation && $count > 0 ? round((float) $row[$measure.'_sum'], 2) : null,
                'avg' => $count > 0 ? round((float) $row[$measure.'_avg'], 2) : null,
                'max' => $count > 0 ? round((float) $row[$measure.'_max'], 2) : null,
                'count' => $count,
            ];
        }

        return new ActivityStats(
            $from->format('Y-m-d'),
            $to->format('Y-m-d'),
            $exerciseType,
            (int) $row['total'],
            $this->activities->countActiveDays($user, $exerciseType, $from, $to->modify('+1 day')),
            $measures,
        );
    }

    /** @return array{\DateTimeImmutable, \DateTimeImmutable} początek i koniec (oba dni włącznie) */
    private function range(Operation $operation): array
    {
        $from = self::queryParameter($operation, 'from');
        $to = self::queryParameter($operation, 'to');

        if (null !== $from) {
            $fromDay = new \DateTimeImmutable($from.' 00:00:00');
            $toDay = new \DateTimeImmutable(($to ?? 'today').' 00:00:00');
            ActivityChartAggregator::assertOrderedRange($fromDay, $toDay, $to);

            return [$fromDay, $toDay];
        }

        $period = self::queryParameter($operation, 'period') ?? 'month';
        $start = ActivityChartAggregator::periodStart(new \DateTimeImmutable((self::queryParameter($operation, 'date') ?? 'today').' 00:00:00'), $period);
        $end = $start->modify(match ($period) {
            'week' => '+6 days',
            'year' => '+1 year -1 day',
            default => 'last day of this month',
        });

        return [$start, $end];
    }
}
