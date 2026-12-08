<?php

namespace App\Serializer;

use Symfony\Component\Serializer\Exception\NotNormalizableValueException;
use Symfony\Component\Serializer\Normalizer\DenormalizerInterface;

/**
 * Ścisły odczyt czasu lokalnego (WIL-2): „RRRR-MM-DDTGG:MM[:SS]”, bez strefy.
 * Domyślny denormalizer ignoruje strefę, przesuwa 30 lutego na marzec i przyjmuje np. „now”.
 */
final class LocalDateTimeDenormalizer implements DenormalizerInterface
{
    public const CONTEXT_KEY = 'local_datetime';

    private const FORMATS = ['Y-m-d\TH:i', 'Y-m-d\TH:i:s'];

    public function denormalize(mixed $data, string $type, ?string $format = null, array $context = []): \DateTimeImmutable
    {
        if (\is_string($data)) {
            foreach (self::FORMATS as $pattern) {
                $date = \DateTimeImmutable::createFromFormat('!'.$pattern, $data);
                // Porównanie zwrotne odrzuca przepełnienia (np. 30 lutego, godzina 25).
                if (false !== $date && $date->format($pattern) === $data) {
                    return $date;
                }
            }
        }

        throw NotNormalizableValueException::createForUnexpectedDataType(
            'Oczekiwany format daty: RRRR-MM-DDTGG:MM (czas lokalny, bez strefy).',
            $data,
            ['RRRR-MM-DDTGG:MM'],
            $context['deserialization_path'] ?? null,
            true,
        );
    }

    public function supportsDenormalization(mixed $data, string $type, ?string $format = null, array $context = []): bool
    {
        return \DateTimeImmutable::class === $type && ($context[self::CONTEXT_KEY] ?? false);
    }

    public function getSupportedTypes(?string $format): array
    {
        return [\DateTimeImmutable::class => false];
    }
}
