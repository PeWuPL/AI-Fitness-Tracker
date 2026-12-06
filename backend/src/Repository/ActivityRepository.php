<?php

namespace App\Repository;

use App\Entity\Activity;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

class ActivityRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Activity::class);
    }

    /**
     * Daty i wartości jednej miary aktywności użytkownika danej formy, w zakresie [from, toExclusive).
     * Pomija aktywności bez tej miary.
     *
     * @param string $measure nazwa pola miary — tylko z białej listy (ActivityChartPoint::MEASURES)
     *
     * @return list<array{date: \DateTimeImmutable, value: string|int}>
     */
    public function findMeasureValues(User $user, int $exerciseTypeId, string $measure, \DateTimeImmutable $from, \DateTimeImmutable $toExclusive): array
    {
        return $this->createQueryBuilder('a')
            ->select('a.date AS date', \sprintf('a.%s AS value', $measure))
            ->andWhere('a.user = :user')
            ->andWhere('IDENTITY(a.exerciseType) = :type')
            ->andWhere('a.date >= :from')
            ->andWhere('a.date < :to')
            ->andWhere(\sprintf('a.%s IS NOT NULL', $measure))
            ->setParameter('user', $user->getId())
            ->setParameter('type', $exerciseTypeId)
            ->setParameter('from', $from, 'datetime_immutable')
            ->setParameter('to', $toExclusive, 'datetime_immutable')
            ->orderBy('a.date', 'ASC')
            ->getQuery()
            ->getArrayResult();
    }
}
