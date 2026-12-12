<?php

namespace App\ApiResource;

use ApiPlatform\Metadata\ApiProperty;
use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\QueryParameter;
use App\State\ActivityChartSeriesProvider;
use Symfony\Component\Validator\Constraints as Assert;

/**
 * Seria wykresu wielu zmiennych (KM3): jedna miara jednej formy ćwiczenia. Odpowiedź = iloczyn
 * wybranych form × miar, każda seria ze swoimi punktami (jak GET /api/activity_chart).
 * Np. porównanie kroków biegania i roweru albo kroków i tętna biegania na jednym wykresie.
 */
#[ApiResource(
    shortName: 'ActivityChartSeries',
    operations: [
        new GetCollection(
            uriTemplate: '/activity_chart_series',
            provider: ActivityChartSeriesProvider::class,
            paginationEnabled: false,
            description: 'Dane do wykresu wielu zmiennych: seria na każdą parę forma × miara, '
                .'zagregowana w okresach. Sumowane: dystans, czas, kroki, kalorie; uśredniane: tempo, tętno, VO2 max.',
            parameters: [
                'exerciseTypes' => new QueryParameter(
                    schema: ['type' => 'string', 'example' => '1,2'],
                    description: 'ID form ćwiczeń po przecinku (maks. '.self::MAX_EXERCISE_TYPES.'); domyślnie wszystkie formy użytkownika',
                    constraints: [new Assert\Regex('/^\d+(,\d+){0,'.(self::MAX_EXERCISE_TYPES - 1).'}$/')],
                ),
                'measures' => new QueryParameter(
                    schema: ['type' => 'string', 'example' => 'steps,heartRate'],
                    description: 'Miary po przecinku: '.self::MEASURES_LIST,
                    required: true,
                    constraints: [new Assert\NotBlank(), new Assert\Regex('/^('.self::MEASURES_PATTERN.')(,('.self::MEASURES_PATTERN.'))*$/')],
                ),
                'period' => new QueryParameter(
                    schema: ['type' => 'string', 'enum' => ActivityChartPoint::PERIODS],
                    description: 'Okres agregacji (domyślnie day)',
                    constraints: [new Assert\Choice(choices: ActivityChartPoint::PERIODS)],
                    default: 'day',
                ),
                'from' => new QueryParameter(
                    schema: ['type' => 'string', 'format' => 'date'],
                    description: 'Data od (włącznie), RRRR-MM-DD; domyślnie 30 dni / 12 tygodni / 12 miesięcy przed „to”',
                    constraints: [new Assert\Date()],
                ),
                'to' => new QueryParameter(
                    schema: ['type' => 'string', 'format' => 'date'],
                    description: 'Data do (włącznie), RRRR-MM-DD; domyślnie dziś',
                    constraints: [new Assert\Date()],
                ),
            ],
        ),
    ],
)]
final class ActivityChartSeries
{
    public const MAX_EXERCISE_TYPES = 10;
    private const MEASURES_PATTERN = 'distanceKm|durationSeconds|steps|caloriesBurned|paceSecondsPerKm|heartRate|vo2Max';
    private const MEASURES_LIST = 'distanceKm, durationSeconds, steps, caloriesBurned, paceSecondsPerKm, heartRate, vo2Max';

    /**
     * @param list<array{period: string, value: float, count: int}> $points
     */
    public function __construct(
        /** Klucz serii „{exerciseType}:{measure}”. */
        #[ApiProperty(identifier: true)]
        public readonly string $key,
        public readonly int $exerciseType,
        public readonly string $exerciseTypeName,
        public readonly string $measure,
        /** sum albo avg (ActivityChartPoint::MEASURES). */
        public readonly string $aggregation,
        /** Punkty serii (okresy bez aktywności pominięte). */
        public readonly array $points,
    ) {
    }
}
