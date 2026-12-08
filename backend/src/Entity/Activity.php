<?php

namespace App\Entity;

use ApiPlatform\Doctrine\Orm\Filter\ExactFilter;
use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Delete;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Patch;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Metadata\QueryParameter;
use App\Filter\ActivitySortFilter;
use App\Filter\DateRangeFilter;
use App\Repository\ActivityRepository;
use App\Security\OwnedByUserInterface;
use App\Serializer\LocalDateTimeDenormalizer;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Attribute\Context;
use Symfony\Component\Serializer\Attribute\Groups;
use Symfony\Component\Serializer\Normalizer\DateTimeNormalizer;
use Symfony\Component\Validator\Constraints as Assert;
use Symfony\Component\Validator\Context\ExecutionContextInterface;

#[ApiResource(
    operations: [
        new GetCollection(parameters: [
            'from' => new QueryParameter(
                filter: new DateRangeFilter(),
                property: 'date',
                filterContext: 'from',
                schema: ['type' => 'string', 'format' => 'date'],
                description: 'Data od (włącznie), RRRR-MM-DD',
                constraints: [new Assert\Date()],
            ),
            'to' => new QueryParameter(
                filter: new DateRangeFilter(),
                property: 'date',
                filterContext: 'to',
                schema: ['type' => 'string', 'format' => 'date'],
                description: 'Data do (włącznie), RRRR-MM-DD; nie wcześniejsza niż „from”',
                constraints: [new Assert\Date()],
            ),
            'exerciseType' => new QueryParameter(
                filter: new ExactFilter(),
                property: 'exerciseType',
                schema: ['type' => 'integer'],
                description: 'ID formy ćwiczenia',
                constraints: [new Assert\Regex('/^\d+$/')],
            ),
            'sort' => new QueryParameter(
                filter: new ActivitySortFilter(),
                schema: ['type' => 'string', 'enum' => ActivitySortFilter::FIELDS],
                description: 'Pole sortowania (domyślnie date)',
                constraints: [new Assert\Choice(choices: ActivitySortFilter::FIELDS)],
                default: 'date',
            ),
            'order' => new QueryParameter(
                schema: ['type' => 'string', 'enum' => ActivitySortFilter::DIRECTIONS],
                description: 'Kierunek sortowania (domyślnie desc)',
                constraints: [new Assert\Choice(choices: ActivitySortFilter::DIRECTIONS)],
                default: 'desc',
            ),
        ]),
        new Get(security: "is_granted('OWNER', object)"),
        // Właściciel = zalogowany użytkownik (OwnerDenormalizer), klient go nie podaje.
        new Post(),
        new Patch(security: "is_granted('OWNER', object)"),
        new Delete(security: "is_granted('OWNER', object)"),
    ],
    normalizationContext: ['groups' => ['activity:read']],
    denormalizationContext: ['groups' => ['activity:write']],
    order: ['date' => 'DESC', 'id' => 'DESC'],
)]
#[ORM\Entity(repositoryClass: ActivityRepository::class)]
#[ORM\Table(name: 'aktywnosc')]
class Activity implements OwnedByUserInterface
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['activity:read'])]
    private ?int $id = null;

    #[ORM\ManyToOne]
    #[ORM\JoinColumn(name: 'uzytkownik_id', nullable: false, onDelete: 'CASCADE')]
    #[Assert\NotNull]
    private ?User $user = null;

    #[ORM\ManyToOne]
    #[ORM\JoinColumn(name: 'forma_cwiczenia_id', nullable: false, onDelete: 'CASCADE')]
    #[Assert\NotNull]
    #[Groups(['activity:read', 'activity:write'])]
    private ?ExerciseType $exerciseType = null;

    /** Data i godzina rozpoczęcia (czas lokalny, bez strefy — WIL-2). */
    #[ORM\Column(name: 'data_rozpoczecia', type: Types::DATETIME_IMMUTABLE)]
    #[Assert\NotNull]
    #[Assert\LessThanOrEqual('now', message: 'activity.date.future')]
    #[Groups(['activity:read', 'activity:write'])]
    #[Context(
        normalizationContext: [DateTimeNormalizer::FORMAT_KEY => 'Y-m-d\TH:i'],
        denormalizationContext: [LocalDateTimeDenormalizer::CONTEXT_KEY => true],
    )]
    private ?\DateTimeImmutable $date = null;

    #[ORM\Column(name: 'tytul', length: 100, nullable: true)]
    #[Assert\Length(max: 100)]
    #[Groups(['activity:read', 'activity:write'])]
    private ?string $title = null;

    // Miary (WF-7.5): każda opcjonalna, ale co najmniej jedna wymagana (WF-7.6).
    // Górne limity odrzucają wartości fizycznie niemożliwe (literówki), bez oceny zdrowotnej (WN-11).

    /** Dystans w km. */
    #[ORM\Column(name: 'dystans_km', type: Types::DECIMAL, precision: 7, scale: 2, nullable: true)]
    #[Assert\Type('numeric')]
    #[Assert\PositiveOrZero]
    #[Assert\LessThanOrEqual(1000)]
    #[Groups(['activity:read', 'activity:write'])]
    private ?string $distanceKm = null;

    /** Czas trwania w sekundach. */
    #[ORM\Column(name: 'czas_trwania_s', nullable: true)]
    #[Assert\Positive]
    #[Assert\LessThanOrEqual(86400)]
    #[Groups(['activity:read', 'activity:write'])]
    private ?int $durationSeconds = null;

    /** Średnie tempo w sekundach na km (np. 330 = 5:30 min/km). */
    #[ORM\Column(name: 'tempo_s_na_km', nullable: true)]
    #[Assert\Positive]
    #[Assert\LessThanOrEqual(3600)]
    #[Groups(['activity:read', 'activity:write'])]
    private ?int $paceSecondsPerKm = null;

    /** Średnie tętno w bpm. */
    #[ORM\Column(name: 'tetno', nullable: true)]
    #[Assert\Positive]
    #[Assert\LessThanOrEqual(250)]
    #[Groups(['activity:read', 'activity:write'])]
    private ?int $heartRate = null;

    #[ORM\Column(name: 'vo2_max', type: Types::DECIMAL, precision: 4, scale: 1, nullable: true)]
    #[Assert\Type('numeric')]
    #[Assert\Positive]
    #[Assert\LessThanOrEqual(100)]
    #[Groups(['activity:read', 'activity:write'])]
    private ?string $vo2Max = null;

    #[ORM\Column(name: 'kroki', nullable: true)]
    #[Assert\PositiveOrZero]
    #[Assert\LessThanOrEqual(200000)]
    #[Groups(['activity:read', 'activity:write'])]
    private ?int $steps = null;

    #[ORM\Column(name: 'spalone_kalorie', type: Types::DECIMAL, precision: 8, scale: 2, nullable: true)]
    #[Assert\Type('numeric')]
    #[Assert\PositiveOrZero]
    #[Assert\LessThanOrEqual(20000)]
    #[Groups(['activity:read', 'activity:write'])]
    private ?string $caloriesBurned = null;

    public function getId(): ?int { return $this->id; }

    public function getUser(): ?User { return $this->user; }
    public function setUser(?User $user): static { $this->user = $user; return $this; }

    public function getExerciseType(): ?ExerciseType { return $this->exerciseType; }
    public function setExerciseType(?ExerciseType $exerciseType): static { $this->exerciseType = $exerciseType; return $this; }

    public function getDate(): ?\DateTimeImmutable { return $this->date; }
    public function setDate(\DateTimeImmutable $date): static { $this->date = $date; return $this; }

    public function getTitle(): ?string { return $this->title; }
    public function setTitle(?string $title): static
    {
        $title = null === $title ? null : trim($title);
        $this->title = '' === $title ? null : $title;

        return $this;
    }

    public function getDistanceKm(): ?string { return $this->distanceKm; }
    public function setDistanceKm(?string $distanceKm): static { $this->distanceKm = $distanceKm; return $this; }

    public function getDurationSeconds(): ?int { return $this->durationSeconds; }
    public function setDurationSeconds(?int $durationSeconds): static { $this->durationSeconds = $durationSeconds; return $this; }

    public function getPaceSecondsPerKm(): ?int { return $this->paceSecondsPerKm; }
    public function setPaceSecondsPerKm(?int $paceSecondsPerKm): static { $this->paceSecondsPerKm = $paceSecondsPerKm; return $this; }

    public function getHeartRate(): ?int { return $this->heartRate; }
    public function setHeartRate(?int $heartRate): static { $this->heartRate = $heartRate; return $this; }

    public function getVo2Max(): ?string { return $this->vo2Max; }
    public function setVo2Max(?string $vo2Max): static { $this->vo2Max = $vo2Max; return $this; }

    public function getSteps(): ?int { return $this->steps; }
    public function setSteps(?int $steps): static { $this->steps = $steps; return $this; }

    public function getCaloriesBurned(): ?string { return $this->caloriesBurned; }
    public function setCaloriesBurned(?string $caloriesBurned): static { $this->caloriesBurned = $caloriesBurned; return $this; }

    /** Wskaźnik „kcal na 1000 kroków” (WF-6.13); null, gdy brak kalorii lub kroków (> 0). */
    #[Groups(['activity:read'])]
    public function getCaloriesPer1000Steps(): ?float
    {
        if (null === $this->caloriesBurned || null === $this->steps || $this->steps <= 0) {
            return null;
        }

        return round((float) $this->caloriesBurned * 1000 / $this->steps, 1);
    }

    #[Assert\Callback]
    public function validateAtLeastOneMeasure(ExecutionContextInterface $context): void
    {
        $measures = [
            $this->distanceKm, $this->durationSeconds, $this->paceSecondsPerKm, $this->heartRate,
            $this->vo2Max, $this->steps, $this->caloriesBurned,
        ];
        foreach ($measures as $measure) {
            if (null !== $measure && '' !== $measure) {
                return;
            }
        }
        $context->buildViolation('activity.measure.required')->addViolation();
    }

    #[Assert\Callback]
    public function validateExerciseTypeOwner(ExecutionContextInterface $context): void
    {
        if ($this->exerciseType !== null && $this->user !== null && $this->exerciseType->getUser() !== $this->user) {
            $context->buildViolation('activity.exercise_type.owner')
                ->atPath('exerciseType')
                ->addViolation();
        }
    }
}
