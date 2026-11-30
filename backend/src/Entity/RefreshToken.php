<?php

namespace App\Entity;

use App\Repository\RefreshTokenRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: RefreshTokenRepository::class)]
#[ORM\Table(name: 'token_odswiezania')]
class RefreshToken
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(name: 'uniewazniony', options: ['default' => false])]
    private bool $revoked = false;

    public function __construct(
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(name: 'uzytkownik_id', nullable: false, onDelete: 'CASCADE')]
        private User $user,

        #[ORM\Column(name: 'token_hash', length: 255, unique: true)]
        private string $tokenHash,

        #[ORM\Column(name: 'data_waznosci', type: Types::DATETIME_IMMUTABLE)]
        private \DateTimeImmutable $expiresAt,
    ) {
    }

    public function getId(): ?int { return $this->id; }

    public function getUser(): User { return $this->user; }

    public function getTokenHash(): string { return $this->tokenHash; }

    public function getExpiresAt(): \DateTimeImmutable { return $this->expiresAt; }

    public function isExpired(\DateTimeImmutable $now = new \DateTimeImmutable()): bool { return $this->expiresAt <= $now; }

    public function isRevoked(): bool { return $this->revoked; }
    public function setRevoked(bool $revoked): static { $this->revoked = $revoked; return $this; }
}
