<?php

namespace App\ApiResource;

use ApiPlatform\Metadata\ApiProperty;
use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\QueryParameter;
use App\State\ActivityChartProvider;
use Symfony\Component\Validator\Constraints as Assert;

/**
 * Punkt wykresu jednej miary jednej formy ćwiczenia (WF-4.1–4.3, WF-5.2), zagregowany po dniu / tygodniu / miesiącu.
 * Przesuwanie wykresu (WF-4.2) = inny zakres from/to. Wiele zmiennych naraz: ActivityChartSeries.
 */
#[ApiResource(
    shortName: 'ActivityChart',
    operations: [
        new GetCollection(
            uriTemplate: '/activity_chart',
            provider: ActivityChartProvider::class,
            paginationEnabled: false,
            description: 'Dane do wykresu: jedna miara jednej formy ćwiczenia, zagregowana w okresach. '
                .'Sumowane: dystans, czas, kroki, kalorie; uśredniane: tempo, tętno, VO2 max.',
            parameters: [
                'exerciseType' => new QueryParameter(
                    schema: ['type' => 'integer'],
                    description: 'ID formy ćwiczenia',
                    required: true,
                    constraints: [new Assert\NotBlank(), new Assert\Regex('/^\d+$/')],
                ),
                'measure' => new QueryParameter(
                    schema: ['type' => 'string', 'enum' => self::MEASURE_NAMES],
                    description: 'Miara',
                    required: true,
                    constraints: [new Assert\NotBlank(), new Assert\Choice(choices: self::MEASURE_NAMES)],
                ),
                'period' => new QueryParameter(
                    schema: ['type' => 'string', 'enum' => self::PERIODS],
                    description: 'Okres agregacji (domyślnie day)',
                    constraints: [new Assert\Choice(choices: self::PERIODS)],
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
final class ActivityChartPoint
{
    /** Miara => sposób agregacji. */
    public const MEASURES = [
        'distanceKm' => 'sum',
        'durationSeconds' => 'sum',
        'steps' => 'sum',
        'caloriesBurned' => 'sum',
        'paceSecondsPerKm' => 'avg',
        'heartRate' => 'avg',
        'vo2Max' => 'avg',
    ];
    public const MEASURE_NAMES = ['distanceKm', 'durationSeconds', 'steps', 'caloriesBurned', 'paceSecondsPerKm', 'heartRate', 'vo2Max'];
    public const PERIODS = ['day', 'week', 'month'];

    public function __construct(
        /** Początek okresu: dzień, poniedziałek tygodnia albo 1. dzień miesiąca (RRRR-MM-DD). */
        #[ApiProperty(identifier: true)]
        public readonly string $period,
        /** Suma albo średnia miary w okresie (zaokrąglona do 2 miejsc). */
        public readonly float $value,
        /** Liczba aktywności w okresie. */
        public readonly int $count,
    ) {
    }
}
