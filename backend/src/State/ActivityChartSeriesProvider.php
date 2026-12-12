<?php

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProviderInterface;
use App\ApiResource\ActivityChartPoint;
use App\ApiResource\ActivityChartSeries;
use App\Entity\User;
use App\Repository\ExerciseTypeRepository;
use App\Service\ActivityChartAggregator;
use Symfony\Bundle\SecurityBundle\Security;

/**
 * Wykres wielu zmiennych: serie dla par forma × miara zalogowanego użytkownika.
 * Cudze i nieistniejące formy są pomijane (bez ujawniania, że istnieją).
 *
 * @implements ProviderInterface<ActivityChartSeries>
 */
final readonly class ActivityChartSeriesProvider implements ProviderInterface
{
    use QueryParameterTrait;

    public function __construct(
        private ActivityChartAggregator $aggregator,
        private ExerciseTypeRepository $exerciseTypes,
        private Security $security,
    ) {
    }

    /** @return list<ActivityChartSeries> */
    public function provide(Operation $operation, array $uriVariables = [], array $context = []): array
    {
        $user = $this->security->getUser();
        if (!$user instanceof User) {
            return [];
        }

        $period = self::queryParameter($operation, 'period') ?? 'day';
        [$from, $to] = $this->aggregator->range($period, self::queryParameter($operation, 'from'), self::queryParameter($operation, 'to'));

        $measures = array_values(array_unique(explode(',', (string) self::queryParameter($operation, 'measures'))));
        $ids = self::queryParameter($operation, 'exerciseTypes');
        $criteria = ['user' => $user];
        if (null !== $ids) {
            $criteria['id'] = array_values(array_unique(array_map('intval', explode(',', $ids))));
        }
        $types = $this->exerciseTypes->findBy($criteria, ['name' => 'ASC'], ActivityChartSeries::MAX_EXERCISE_TYPES);

        $series = [];
        foreach ($types as $type) {
            foreach ($measures as $measure) {
                $series[] = new ActivityChartSeries(
                    $type->getId().':'.$measure,
                    (int) $type->getId(),
                    (string) $type->getName(),
                    $measure,
                    ActivityChartPoint::MEASURES[$measure],
                    // Tablice, nie obiekty zasobu ActivityChartPoint — inaczej JSON-LD podstawiłby IRI.
                    array_map(
                        static fn (ActivityChartPoint $p): array => ['period' => $p->period, 'value' => $p->value, 'count' => $p->count],
                        $this->aggregator->points($user, (int) $type->getId(), $measure, $period, $from, $to),
                    ),
                );
            }
        }

        return $series;
    }
}
