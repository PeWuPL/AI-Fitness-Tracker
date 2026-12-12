<?php

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProviderInterface;
use App\Entity\User;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\HttpKernel\Exception\UnauthorizedHttpException;

/**
 * Zwraca zalogowanego użytkownika dla /api/me (profil, WF-10.1, WF-10.3).
 * Bez identyfikatora w URL — nie da się odczytać ani zmienić cudzego profilu.
 *
 * @implements ProviderInterface<User>
 */
final readonly class CurrentUserProvider implements ProviderInterface
{
    public function __construct(private Security $security)
    {
    }

    public function provide(Operation $operation, array $uriVariables = [], array $context = []): User
    {
        $user = $this->security->getUser();
        if (!$user instanceof User) {
            // access_control zwraca 401 wcześniej; to tylko zabezpieczenie.
            throw new UnauthorizedHttpException('Bearer');
        }

        return $user;
    }
}
