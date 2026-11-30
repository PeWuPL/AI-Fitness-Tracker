<?php

namespace App\Filter;

use ApiPlatform\Doctrine\Orm\Filter\FilterInterface;
use ApiPlatform\Doctrine\Orm\Util\QueryNameGeneratorInterface;
use ApiPlatform\Metadata\BackwardCompatibleFilterDescriptionTrait;
use ApiPlatform\Metadata\Operation;
use Doctrine\ORM\QueryBuilder;

/**
 * Sortowanie historii aktywności: `sort` = date | steps | caloriesBurned, kierunek z parametru `order` (asc | desc).
 * Aktywności bez kroków / kalorii zawsze na końcu; przy remisie najnowsze pierwsze.
 */
final class ActivitySortFilter implements FilterInterface
{
    use BackwardCompatibleFilterDescriptionTrait;

    public const FIELDS = ['date', 'steps', 'caloriesBurned'];
    public const DIRECTIONS = ['asc', 'desc'];

    public function apply(QueryBuilder $queryBuilder, QueryNameGeneratorInterface $queryNameGenerator, string $resourceClass, ?Operation $operation = null, array $context = []): void
    {
        $field = $context['parameter']?->getValue(null);
        if (!\in_array($field, self::FIELDS, true)) {
            return;
        }
        $direction = $operation?->getParameters()?->get('order')?->getValue(null);
        $direction = \in_array($direction, self::DIRECTIONS, true) ? strtoupper($direction) : 'DESC';

        $alias = $queryBuilder->getRootAliases()[0];
        if ('date' !== $field) {
            $queryBuilder
                ->addSelect(\sprintf('CASE WHEN %1$s.%2$s IS NULL THEN 1 ELSE 0 END AS HIDDEN _sort_nulls', $alias, $field))
                ->addOrderBy('_sort_nulls', 'ASC');
        }
        $queryBuilder->addOrderBy(\sprintf('%s.%s', $alias, $field), $direction);
        if ('date' !== $field) {
            $queryBuilder->addOrderBy("$alias.date", 'DESC');
        }
        $queryBuilder->addOrderBy("$alias.id", 'date' === $field ? $direction : 'DESC');
    }
}
