<?php

namespace App\Filter;

use ApiPlatform\Doctrine\Orm\Filter\FilterInterface;
use ApiPlatform\Doctrine\Orm\Util\QueryNameGeneratorInterface;
use ApiPlatform\Metadata\BackwardCompatibleFilterDescriptionTrait;
use ApiPlatform\Metadata\Operation;
use ApiPlatform\Validator\Exception\ValidationException;
use Doctrine\ORM\QueryBuilder;
use Symfony\Component\Validator\ConstraintViolation;
use Symfony\Component\Validator\ConstraintViolationList;

/**
 * Zakres dni włącznie: `filterContext: 'from'` — od początku dnia, `filterContext: 'to'` — do końca dnia.
 * Format daty sprawdza Assert\Date na parametrze; tutaj dodatkowo `to` nie może być przed `from`.
 */
final class DateRangeFilter implements FilterInterface
{
    use BackwardCompatibleFilterDescriptionTrait;

    public function apply(QueryBuilder $queryBuilder, QueryNameGeneratorInterface $queryNameGenerator, string $resourceClass, ?Operation $operation = null, array $context = []): void
    {
        $parameter = $context['parameter'] ?? null;
        $value = $parameter?->getValue(null);
        if (!\is_string($value) || '' === $value || null === $parameter->getProperty()) {
            return;
        }

        $bound = $parameter->getFilterContext();
        if ('to' === $bound) {
            $from = $operation?->getParameters()?->get('from')?->getValue(null);
            if (\is_string($from) && '' !== $from && $value < $from) {
                throw new ValidationException(new ConstraintViolationList([
                    new ConstraintViolation('Data „do” nie może być wcześniejsza niż data „od”.', null, [], null, $parameter->getKey(), $value),
                ]));
            }
        }

        // Kolumna zawiera godzinę: `from` = od północy, `to` = przed północą następnego dnia.
        $day = new \DateTimeImmutable($value.' 00:00:00');
        $alias = $queryBuilder->getRootAliases()[0];
        $name = $queryNameGenerator->generateParameterName($parameter->getProperty());
        $queryBuilder
            ->andWhere(\sprintf('%s.%s %s :%s', $alias, $parameter->getProperty(), 'to' === $bound ? '<' : '>=', $name))
            ->setParameter($name, 'to' === $bound ? $day->modify('+1 day') : $day, 'datetime_immutable');
    }
}
