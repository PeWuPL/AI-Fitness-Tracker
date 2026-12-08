<?php

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProcessorInterface;
use ApiPlatform\Validator\Exception\ValidationException;
use App\ApiResource\Registration;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Validator\Validator\ValidatorInterface;

/**
 * Tworzy konto z danych rejestracji. Hasło trafia do bazy wyłącznie jako hash (WN-8).
 *
 * @implements ProcessorInterface<Registration, User>
 */
final readonly class RegistrationProcessor implements ProcessorInterface
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private UserPasswordHasherInterface $passwordHasher,
        private ValidatorInterface $validator,
    ) {
    }

    public function process(mixed $data, Operation $operation, array $uriVariables = [], array $context = []): User
    {
        \assert($data instanceof Registration);

        $user = (new User())
            ->setEmail(mb_strtolower(trim((string) $data->email)))
            ->setFirstName(null !== $data->firstName && '' !== trim($data->firstName) ? trim($data->firstName) : null);

        // Walidacja encji: unikalność e-maila (UniqueEntity) — ten sam format błędu 422 co DTO.
        $violations = $this->validator->validate($user);
        if (\count($violations) > 0) {
            throw new ValidationException($violations);
        }

        $user->setPassword($this->passwordHasher->hashPassword($user, (string) $data->password));

        $this->entityManager->persist($user);
        $this->entityManager->flush();

        return $user;
    }
}
