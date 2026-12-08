<?php

namespace App\Security\Voter;

use App\Entity\User;
use App\Security\OwnedByUserInterface;
use Symfony\Component\Security\Core\Authentication\Token\TokenInterface;
use Symfony\Component\Security\Core\Authorization\Voter\Vote;
use Symfony\Component\Security\Core\Authorization\Voter\Voter;

/**
 * Dostęp do zasobu tylko dla jego właściciela (UŻ-2: użytkownik widzi tylko swoje dane).
 * Użycie: is_granted('OWNER', object) — w operacjach API Platform (security) lub #[IsGranted].
 *
 * @extends Voter<string, OwnedByUserInterface>
 */
final class OwnerVoter extends Voter
{
    public const OWNER = 'OWNER';

    protected function supports(string $attribute, mixed $subject): bool
    {
        return self::OWNER === $attribute && $subject instanceof OwnedByUserInterface;
    }

    protected function voteOnAttribute(string $attribute, mixed $subject, TokenInterface $token, ?Vote $vote = null): bool
    {
        $user = $token->getUser();
        if (!$user instanceof User || null === $user->getId()) {
            return false;
        }

        // Porównanie po ID: obiekt użytkownika z JWT i z relacji encji to nie zawsze ta sama instancja.
        return $subject->getUser()?->getId() === $user->getId();
    }
}
