<?php

namespace App\Entity;

use App\Repository\ExerciseTypeRepository;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Bridge\Doctrine\Validator\Constraints\UniqueEntity;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: ExerciseTypeRepository::class)]
#[ORM\Table(name: 'forma_cwiczenia')]
#[ORM\UniqueConstraint(name: 'uniq_forma_uzytkownik_nazwa', columns: ['uzytkownik_id', 'nazwa'])]
#[UniqueEntity(fields: ['user', 'name'], message: 'Masz już formę ćwiczenia o tej nazwie.', errorPath: 'name')]
class ExerciseType
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne]
    #[ORM\JoinColumn(name: 'uzytkownik_id', nullable: false, onDelete: 'CASCADE')]
    #[Assert\NotNull]
    private ?User $user = null;

    #[ORM\Column(name: 'nazwa', length: 100, options: ['collation' => 'NOCASE'])]
    #[Assert\NotBlank]
    #[Assert\Length(max: 100)]
    private ?string $name = null;

    #[ORM\Column(name: 'jednostka', length: 30)]
    #[Assert\NotBlank]
    #[Assert\Length(max: 30)]
    private ?string $unit = null;

    #[ORM\Column(name: 'typ_wykresu', length: 30)]
    #[Assert\NotBlank]
    #[Assert\Length(max: 30)]
    private ?string $chartType = null;

    public function getId(): ?int { return $this->id; }

    public function getUser(): ?User { return $this->user; }
    public function setUser(?User $user): static { $this->user = $user; return $this; }

    public function getName(): ?string { return $this->name; }
    public function setName(string $name): static { $this->name = trim($name); return $this; }

    public function getUnit(): ?string { return $this->unit; }
    public function setUnit(string $unit): static { $this->unit = $unit; return $this; }

    public function getChartType(): ?string { return $this->chartType; }
    public function setChartType(string $chartType): static { $this->chartType = $chartType; return $this; }
}
