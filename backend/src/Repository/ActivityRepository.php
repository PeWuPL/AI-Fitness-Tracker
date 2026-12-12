<?php

namespace App\Repository;

use App\ApiResource\ActivityChartPoint;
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

    /**
     * Agregaty aktywności użytkownika w zakresie [from, toExclusive): COUNT wszystkich oraz
     * SUM / AVG / MAX / COUNT każdej miary (SQL pomija NULL — średnia tylko z aktywności z daną miarą).
     *
     * @return array<string, string|int|float|null> klucze: total, {miara}_sum, {miara}_avg, {miara}_max, {miara}_count
     */
    public function aggregateStats(User $user, ?int $exerciseTypeId, \DateTimeImmutable $from, \DateTimeImmutable $toExclusive): array
    {
        $qb = $this->rangeQuery($user, $exerciseTypeId, $from, $toExclusive)->select('COUNT(a.id) AS total');
        foreach (array_keys(ActivityChartPoint::MEASURES) as $measure) {
            $qb->addSelect(\sprintf('SUM(a.%1$s) AS %1$s_sum, AVG(a.%1$s) AS %1$s_avg, MAX(a.%1$s) AS %1$s_max, COUNT(a.%1$s) AS %1$s_count', $measure));
        }

        return $qb->getQuery()->getSingleResult();
    }

    /** Liczba różnych dni z co najmniej jedną aktywnością w zakresie [from, toExclusive). */
    public function countActiveDays(User $user, ?int $exerciseTypeId, \DateTimeImmutable $from, \DateTimeImmutable $toExclusive): int
    {
        $dates = $this->rangeQuery($user, $exerciseTypeId, $from, $toExclusive)
            ->select('a.date AS date')
            ->getQuery()
            ->getArrayResult();

        return \count(array_unique(array_map(static fn (array $r): string => $r['date']->format('Y-m-d'), $dates)));
    }

    private function rangeQuery(User $user, ?int $exerciseTypeId, \DateTimeImmutable $from, \DateTimeImmutable $toExclusive): \Doctrine\ORM\QueryBuilder
    {
        $qb = $this->createQueryBuilder('a')
            ->andWhere('a.user = :user')
            ->andWhere('a.date >= :from')
            ->andWhere('a.date < :to')
            ->setParameter('user', $user->getId())
            ->setParameter('from', $from, 'datetime_immutable')
            ->setParameter('to', $toExclusive, 'datetime_immutable');
        if (null !== $exerciseTypeId) {
            $qb->andWhere('IDENTITY(a.exerciseType) = :type')->setParameter('type', $exerciseTypeId);
        }

        return $qb;
    }
}
