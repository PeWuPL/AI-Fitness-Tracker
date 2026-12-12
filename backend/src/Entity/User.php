<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\Patch;
use App\Enum\AccountStatus;
use App\State\CurrentUserProvider;
use App\Repository\UserRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Bridge\Doctrine\Validator\Constraints\UniqueEntity;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Symfony\Component\Serializer\Attribute\Groups;
use Symfony\Component\Serializer\Attribute\Ignore;
use Symfony\Component\Security\Core\User\UserInterface;
use Symfony\Component\Validator\Constraints as Assert;
use Symfony\Component\Validator\Context\ExecutionContextInterface;

/**
 * Profil zalogowanego użytkownika (WF-10.1, WF-10.3): GET/PATCH /api/me.
 * Zmienne: imię, wiek, waga, wzrost, ulubiona forma ćwiczenia. E-mail, hasło i status — tylko do odczytu / ukryte.
 */
#[ApiResource(
    shortName: 'Profile',
    operations: [
        new Get(uriTemplate: '/me', provider: CurrentUserProvider::class, description: 'Profil zalogowanego użytkownika.'),
        // read: true — bez zmiennych w URL API Platform domyślnie nie wczytuje obiektu przed PATCH.
        new Patch(uriTemplate: '/me', provider: CurrentUserProvider::class, read: true, description: 'Edycja profilu (imię, wiek, waga, wzrost, ulubiona forma).'),
    ],
    normalizationContext: ['groups' => ['user:read']],
    denormalizationContext: ['groups' => ['user:write']],
)]
#[ORM\Entity(repositoryClass: UserRepository::class)]
#[ORM\Table(name: 'uzytkownik')]
#[UniqueEntity(fields: ['email'], message: 'user.email.unique')]
class User implements UserInterface, PasswordAuthenticatedUserInterface
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['user:read'])]
    private ?int $id = null;

    #[ORM\Column(name: 'email', length: 180, unique: true)]
    #[Assert\NotBlank]
    #[Assert\Email]
    #[Assert\Length(max: 180)]
    #[Groups(['user:read'])]
    private ?string $email = null;

    #[ORM\Column(name: 'hash_hasla', length: 255)]
    #[Ignore]
    private ?string $password = null;

    #[ORM\Column(name: 'status_konta', length: 20, enumType: AccountStatus::class, options: ['default' => 'active'])]
    private AccountStatus $accountStatus = AccountStatus::Active;

    #[ORM\Column(name: 'imie', length: 100, nullable: true)]
    #[Assert\Length(max: 100)]
    #[Groups(['user:read', 'user:write'])]
    private ?string $firstName = null;

    #[ORM\Column(name: 'wiek', nullable: true)]
    #[Assert\Range(min: 1, max: 120)]
    #[Groups(['user:read', 'user:write'])]
    private ?int $age = null;

    #[ORM\Column(name: 'waga', type: Types::DECIMAL, precision: 5, scale: 2, nullable: true)]
    #[Assert\Type('numeric')]
    #[Assert\Range(min: 1, max: 500)]
    #[Groups(['user:read', 'user:write'])]
    private ?string $weight = null;

    #[ORM\Column(name: 'wzrost', type: Types::DECIMAL, precision: 5, scale: 2, nullable: true)]
    #[Assert\Type('numeric')]
    #[Assert\Range(min: 30, max: 300)]
    #[Groups(['user:read', 'user:write'])]
    private ?string $height = null;

    #[ORM\Column(name: 'data_rejestracji', type: Types::DATETIME_IMMUTABLE)]
    #[Groups(['user:read'])]
    private \DateTimeImmutable $registrationDate;

    #[ORM\ManyToOne]
    #[ORM\JoinColumn(name: 'ulubiona_forma_id', nullable: true, onDelete: 'SET NULL')]
    #[Groups(['user:read', 'user:write'])]
    private ?ExerciseType $favoriteExerciseType = null;

    public function getId(): ?int { return $this->id; }

    public function getEmail(): ?string { return $this->email; }
    public function setEmail(string $email): static { $this->email = $email; return $this; }

    public function getUserIdentifier(): string { return (string) $this->email; }

    public function getRoles(): array { return ['ROLE_USER']; }

    #[Ignore]
    public function getPassword(): ?string { return $this->password; }
    public function setPassword(string $password): static { $this->password = $password; return $this; }

    public function getAccountStatus(): AccountStatus { return $this->accountStatus; }
    public function setAccountStatus(AccountStatus $accountStatus): static { $this->accountStatus = $accountStatus; return $this; }

    public function getFirstName(): ?string { return $this->firstName; }
    public function setFirstName(?string $firstName): static { $this->firstName = $firstName; return $this; }

    public function getAge(): ?int { return $this->age; }
    public function setAge(?int $age): static { $this->age = $age; return $this; }

    public function getWeight(): ?string { return $this->weight; }
    public function setWeight(?string $weight): static { $this->weight = $weight; return $this; }

    public function getHeight(): ?string { return $this->height; }
    public function setHeight(?string $height): static { $this->height = $height; return $this; }

    public function getFavoriteExerciseType(): ?ExerciseType { return $this->favoriteExerciseType; }
    public function setFavoriteExerciseType(?ExerciseType $type): static { $this->favoriteExerciseType = $type; return $this; }

    #[Assert\Callback]
    public function validateFavoriteExerciseTypeOwner(ExecutionContextInterface $context): void
    {
        if ($this->favoriteExerciseType !== null && $this->favoriteExerciseType->getUser() !== $this) {
            $context->buildViolation('user.favorite_exercise_type.owner')
                ->atPath('favoriteExerciseType')
                ->addViolation();
        }
    }

    public function __construct()
    {
        $this->registrationDate = new \DateTimeImmutable();
    }

    public function getRegistrationDate(): \DateTimeImmutable { return $this->registrationDate; }
}
