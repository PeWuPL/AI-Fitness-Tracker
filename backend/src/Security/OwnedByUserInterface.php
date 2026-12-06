<?php

namespace App\Security;

use App\Entity\User;

/**
 * Zasób należący do jednego użytkownika — widzi go i zmienia tylko właściciel
 * (OwnerVoter, CurrentUserExtension).
 */
interface OwnedByUserInterface
{
    public function getUser(): ?User;
}
