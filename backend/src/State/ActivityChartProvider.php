<?php

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProviderInterface;
use App\ApiResource\ActivityChartPoint;
use App\Entity\User;
use App\Service\ActivityChartAggregator;
use Symfony\Bundle\SecurityBundle\Security;

/**
 * Agreguje jedną miarę aktywności zalogowanego użytkownika w okresach (dzień / tydzień / miesiąc).
 * Okresy bez aktywności są pomijane (luka na wykresie). Cudza forma ćwiczenia → pusta lista.
 *
 * @implements ProviderInterface<ActivityChartPoint>
 */
final readonly class ActivityChartProvider implements ProviderInterface
{
    use QueryParameterTrait;

    public function __construct(
        private ActivityChartAggregator $aggregator,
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

        $period = self::queryParameter($operation, 'period') ?? 'day';
        [$from, $to] = $this->aggregator->range($period, self::queryParameter($operation, 'from'), self::queryParameter($operation, 'to'));

        return $this->aggregator->points(
            $user,
            (int) self::queryParameter($operation, 'exerciseType'),
            (string) self::queryParameter($operation, 'measure'),
            $period,
            $from,
            $to,
        );
    }
}
