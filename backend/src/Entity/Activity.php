<?php

namespace App\Entity;

use ApiPlatform\Doctrine\Orm\Filter\ExactFilter;
use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\QueryParameter;
use App\Filter\ActivitySortFilter;
use App\Filter\DateRangeFilter;
use App\Repository\ActivityRepository;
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
        new Get(),
    ],
    normalizationContext: ['groups' => ['activity:read']],
    order: ['date' => 'DESC', 'id' => 'DESC'],
)]
#[ORM\Entity(repositoryClass: ActivityRepository::class)]
#[ORM\Table(name: 'aktywnosc')]
class Activity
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
    #[Groups(['activity:read'])]
    private ?ExerciseType $exerciseType = null;

    #[ORM\Column(name: 'data', type: Types::DATE_IMMUTABLE)]
    #[Assert\NotNull]
    #[Groups(['activity:read'])]
    #[Context([DateTimeNormalizer::FORMAT_KEY => 'Y-m-d'])]
    private ?\DateTimeImmutable $date = null;

    #[ORM\Column(name: 'wartosc', type: Types::DECIMAL, precision: 10, scale: 2)]
    #[Assert\NotBlank]
    #[Assert\Type('numeric')]
    #[Assert\PositiveOrZero]
    #[Groups(['activity:read'])]
    private ?string $value = null;

    #[ORM\Column(name: 'kroki', nullable: true)]
    #[Assert\PositiveOrZero]
    #[Groups(['activity:read'])]
    private ?int $steps = null;

    #[ORM\Column(name: 'spalone_kalorie', type: Types::DECIMAL, precision: 8, scale: 2, nullable: true)]
    #[Assert\Type('numeric')]
    #[Assert\PositiveOrZero]
    #[Groups(['activity:read'])]
    private ?string $caloriesBurned = null;

    #[ORM\Column(name: 'notatka', type: Types::TEXT, nullable: true)]
    #[Assert\Length(max: 1000)]
    #[Groups(['activity:read'])]
    private ?string $note = null;

    public function getId(): ?int { return $this->id; }

    public function getUser(): ?User { return $this->user; }
    public function setUser(?User $user): static { $this->user = $user; return $this; }

    public function getExerciseType(): ?ExerciseType { return $this->exerciseType; }
    public function setExerciseType(?ExerciseType $exerciseType): static { $this->exerciseType = $exerciseType; return $this; }

    public function getDate(): ?\DateTimeImmutable { return $this->date; }
    public function setDate(\DateTimeImmutable $date): static { $this->date = $date; return $this; }

    public function getValue(): ?string { return $this->value; }
    public function setValue(string $value): static { $this->value = $value; return $this; }

    public function getSteps(): ?int { return $this->steps; }
    public function setSteps(?int $steps): static { $this->steps = $steps; return $this; }

    public function getCaloriesBurned(): ?string { return $this->caloriesBurned; }
    public function setCaloriesBurned(?string $caloriesBurned): static { $this->caloriesBurned = $caloriesBurned; return $this; }

    #[Assert\Callback]
    public function validateExerciseTypeOwner(ExecutionContextInterface $context): void
    {
        if ($this->exerciseType !== null && $this->user !== null && $this->exerciseType->getUser() !== $this->user) {
            $context->buildViolation('Ta forma ćwiczenia nie należy do użytkownika.')
                ->atPath('exerciseType')
                ->addViolation();
        }
    }

    public function getNote(): ?string { return $this->note; }
    public function setNote(?string $note): static { $this->note = $note; return $this; }
}
