<?php

namespace App\Security;

use App\Entity\User;

/**
 * Zasób należący do jednego użytkownika — widzi go i zmienia tylko właściciel
 * (OwnerVoter, CurrentUserExtension); nowy dostaje właściciela z tokenu (OwnerDenormalizer).
 */
interface OwnedByUserInterface
{
    public function getUser(): ?User;

    public function setUser(?User $user): static;
}
