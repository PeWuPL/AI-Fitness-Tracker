<?php

namespace App\ApiResource;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\QueryParameter;
use App\State\ActivityStatsProvider;
use Symfony\Component\Validator\Constraints as Assert;

/**
 * Statystyki aktywności w okresie (WF-9.1–9.3, WF-9.7, karta statystyk WF-5.2):
 * liczba treningów oraz dla każdej miary suma, średnia, maksimum i liczba pomiarów (SUM, AVG, MAX, COUNT).
 */
#[ApiResource(
    shortName: 'ActivityStats',
    operations: [
        new Get(
            uriTemplate: '/activity_stats',
            provider: ActivityStatsProvider::class,
            description: 'Statystyki aktywności zalogowanego użytkownika w okresie. Domyślnie bieżący miesiąc. '
                .'„from” (opcjonalnie z „to”) ustawia zakres własny zamiast „period”.',
            parameters: [
                'period' => new QueryParameter(
                    schema: ['type' => 'string', 'enum' => self::PERIODS],
                    description: 'Okres kalendarzowy zawierający „date” (domyślnie month)',
                    constraints: [new Assert\Choice(choices: self::PERIODS)],
                    default: 'month',
                ),
                'date' => new QueryParameter(
                    schema: ['type' => 'string', 'format' => 'date'],
                    description: 'Dzień wyznaczający okres „period”, RRRR-MM-DD; domyślnie dziś (np. 2026-11-15 + month = listopad)',
                    constraints: [new Assert\Date()],
                ),
                'from' => new QueryParameter(
                    schema: ['type' => 'string', 'format' => 'date'],
                    description: 'Zakres własny: data od (włącznie), RRRR-MM-DD',
                    constraints: [new Assert\Date()],
                ),
                'to' => new QueryParameter(
                    schema: ['type' => 'string', 'format' => 'date'],
                    description: 'Zakres własny: data do (włącznie), RRRR-MM-DD; domyślnie dziś; nie wcześniejsza niż „from”',
                    constraints: [new Assert\Date()],
                ),
                'exerciseType' => new QueryParameter(
                    schema: ['type' => 'integer'],
                    description: 'ID formy ćwiczenia; domyślnie wszystkie formy',
                    constraints: [new Assert\Regex('/^\d+$/')],
                ),
            ],
        ),
    ],
)]
final class ActivityStats
{
    public const PERIODS = ['week', 'month', 'year'];

    /**
     * @param array<string, array{sum: float|null, avg: float|null, max: float|null, count: int}> $measures
     */
    public function __construct(
        /** Początek zakresu (RRRR-MM-DD, włącznie). */
        public readonly string $from,
        /** Koniec zakresu (RRRR-MM-DD, włącznie). */
        public readonly string $to,
        /** ID formy albo null = wszystkie formy. */
        public readonly ?int $exerciseType,
        /** Liczba treningów (aktywności) w zakresie. */
        public readonly int $count,
        /** Liczba różnych dni z aktywnością. */
        public readonly int $activeDays,
        /**
         * Miara => sum / avg / max (zaokrąglone do 2 miejsc; null bez pomiarów) i count (liczba aktywności z tą miarą).
         * Dla miar uśrednianych (tempo, tętno, VO2 max) sum = null.
         */
        public readonly array $measures,
    ) {
    }
}
