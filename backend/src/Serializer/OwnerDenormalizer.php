<?php

namespace App\Serializer;

use App\Entity\User;
use App\Security\OwnedByUserInterface;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\Serializer\Normalizer\DenormalizerAwareInterface;
use Symfony\Component\Serializer\Normalizer\DenormalizerAwareTrait;
use Symfony\Component\Serializer\Normalizer\DenormalizerInterface;

/**
 * Nowy zasób OwnedByUserInterface dostaje właściciela = zalogowanego użytkownika.
 * Już przy deserializacji, czyli przed walidacją — reguły zależne od właściciela
 * (np. „forma musi należeć do użytkownika”, unikalność nazwy formy) widzą go od razu.
 */
final class OwnerDenormalizer implements DenormalizerInterface, DenormalizerAwareInterface
{
    use DenormalizerAwareTrait;

    private const ALREADY_CALLED = 'app_owner_denormalizer_called';

    public function __construct(private readonly Security $security)
    {
    }

    public function denormalize(mixed $data, string $type, ?string $format = null, array $context = []): mixed
    {
        $context[self::ALREADY_CALLED] = true;
        $object = $this->denormalizer->denormalize($data, $type, $format, $context);

        $user = $this->security->getUser();
        if ($object instanceof OwnedByUserInterface && null === $object->getUser() && $user instanceof User) {
            $object->setUser($user);
        }

        return $object;
    }

    public function supportsDenormalization(mixed $data, string $type, ?string $format = null, array $context = []): bool
    {
        // Tylko główny obiekt żądania: zagnieżdżone odwołania (IRI) to istniejące rekordy.
        return !isset($context[self::ALREADY_CALLED])
            && !isset($context['api_attribute'])
            && is_a($type, OwnedByUserInterface::class, true);
    }

    public function getSupportedTypes(?string $format): array
    {
        return [OwnedByUserInterface::class => false];
    }
}
