<?php

namespace App\Doctrine;

use ApiPlatform\Doctrine\Orm\Extension\QueryCollectionExtensionInterface;
use ApiPlatform\Doctrine\Orm\Extension\QueryItemExtensionInterface;
use ApiPlatform\Doctrine\Orm\Util\QueryNameGeneratorInterface;
use ApiPlatform\Metadata\Operation;
use App\Entity\User;
use App\Security\OwnedByUserInterface;
use Doctrine\ORM\QueryBuilder;
use Symfony\Bundle\SecurityBundle\Security;

/**
 * Zawęża zapytania API Platform do zasobów zalogowanego użytkownika.
 * Listy: tylko własne rekordy. Pojedynczy rekord innego użytkownika: 404 (nie zdradza, że istnieje).
 * Voter (OwnerVoter) sprawdza pojedyncze obiekty, ale nie filtruje list — stąd to rozszerzenie.
 */
final readonly class CurrentUserExtension implements QueryCollectionExtensionInterface, QueryItemExtensionInterface
{
    public function __construct(private Security $security)
    {
    }

    public function applyToCollection(QueryBuilder $queryBuilder, QueryNameGeneratorInterface $queryNameGenerator, string $resourceClass, ?Operation $operation = null, array $context = []): void
    {
        $this->restrictToCurrentUser($queryBuilder, $queryNameGenerator, $resourceClass);
    }

    public function applyToItem(QueryBuilder $queryBuilder, QueryNameGeneratorInterface $queryNameGenerator, string $resourceClass, array $identifiers, ?Operation $operation = null, array $context = []): void
    {
        $this->restrictToCurrentUser($queryBuilder, $queryNameGenerator, $resourceClass);
    }

    private function restrictToCurrentUser(QueryBuilder $queryBuilder, QueryNameGeneratorInterface $queryNameGenerator, string $resourceClass): void
    {
        if (!is_a($resourceClass, OwnedByUserInterface::class, true)) {
            return;
        }

        $user = $this->security->getUser();
        $parameter = $queryNameGenerator->generateParameterName('current_user');
        $rootAlias = $queryBuilder->getRootAliases()[0];

        if (!$user instanceof User) {
            // Bez zalogowania nic (access_control i tak zwraca wcześniej 401).
            $queryBuilder->andWhere('1 = 0');

            return;
        }

        $queryBuilder
            ->andWhere(\sprintf('%s.user = :%s', $rootAlias, $parameter))
            ->setParameter($parameter, $user->getId());
    }
}
