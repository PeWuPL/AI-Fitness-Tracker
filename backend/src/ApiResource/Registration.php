<?php

namespace App\ApiResource;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Post;
use App\State\RegistrationProcessor;
use Symfony\Component\Validator\Constraints as Assert;

/**
 * Dane formularza rejestracji (WF-1.1, WF-1.3, WF-1.6). Tylko wejście — nigdzie nie zapisywane.
 * Imię opcjonalne: minimalizacja danych (SRS, zmiana 2026-12-02) wymaga tylko e-maila i hasła.
 */
#[ApiResource(
    shortName: 'Registration',
    operations: [
        new Post(
            uriTemplate: '/register',
            status: 201,
            processor: RegistrationProcessor::class,
            normalizationContext: ['groups' => ['user:read']],
            description: 'Rejestracja konta (e-mail + hasło).',
        ),
    ],
)]
final class Registration
{
    public const PASSWORD_MIN_LENGTH = 8;

    // Spacje na brzegach są przycinane (tu i w RegistrationProcessor).
    #[Assert\NotBlank(normalizer: 'trim')]
    #[Assert\Email(normalizer: 'trim')]
    #[Assert\Length(max: 180, normalizer: 'trim')]
    public ?string $email = null;

    // max: ograniczenie kosztu hashowania przy bardzo długim haśle.
    #[Assert\NotBlank]
    #[Assert\Length(min: self::PASSWORD_MIN_LENGTH, max: 4096, minMessage: 'user.password.too_short')]
    public ?string $password = null;

    #[Assert\NotBlank]
    #[Assert\EqualTo(propertyPath: 'password', message: 'user.password.mismatch')]
    public ?string $repeatPassword = null;

    #[Assert\Length(max: 100)]
    public ?string $firstName = null;

    #[Assert\IsTrue(message: 'user.privacy_policy.required')]
    public bool $privacyPolicyAccepted = false;
}
