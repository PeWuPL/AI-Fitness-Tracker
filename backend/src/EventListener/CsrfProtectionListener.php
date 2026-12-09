<?php

namespace App\EventListener;

use App\Security\CsrfTokenService;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Contracts\Translation\TranslatorInterface;

/**
 * Weryfikuje bezstanowy token CSRF (double-submit cookie) dla żądań modyfikujących pod /api/*.
 * Priorytet 12: po LocaleSubscriber (40) i LocaleAwareListener (15), przed firewallem (8 — obsługuje /api/login i /api/logout).
 */
#[AsEventListener(event: RequestEvent::class, priority: 12)]
final readonly class CsrfProtectionListener
{
    public const ERROR_TYPE = 'urn:samozamykacz:error:csrf';
    private const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS'];

    public function __construct(
        private CsrfTokenService $csrfTokens,
        private TranslatorInterface $translator,
    ) {
    }

    public function __invoke(RequestEvent $event): void
    {
        if (!$event->isMainRequest()) {
            return;
        }

        $request = $event->getRequest();
        // Bezpieczne metody HTTP nie zmieniają stanu aplikacji i nie wymagają tokena CSRF.
        if (\in_array($request->getMethod(), self::SAFE_METHODS, true)) {
            return;
        }

        // Ochrona obejmuje wyłącznie endpointy API (w tym /api/login, /api/register, /api/logout i zasoby API Platform).
        $path = $request->getPathInfo();
        if ('/api' !== $path && !str_starts_with($path, '/api/')) {
            return;
        }

        $cookieToken = $request->cookies->get(CsrfTokenService::COOKIE_NAME);
        $headerToken = $request->headers->get(CsrfTokenService::HEADER_NAME);

        if ($this->csrfTokens->isValid(
            \is_string($cookieToken) ? $cookieToken : null,
            \is_string($headerToken) ? $headerToken : null,
        )) {
            return;
        }

        $locale = $request->getLocale();
        $event->setResponse(new JsonResponse([
            'type' => self::ERROR_TYPE,
            'title' => $this->translator->trans('csrf.invalid_title', [], 'security', $locale),
            'detail' => $this->translator->trans('csrf.invalid_token', [], 'security', $locale),
            'status' => Response::HTTP_FORBIDDEN,
        ], Response::HTTP_FORBIDDEN, [
            'Content-Type' => 'application/problem+json',
        ]));
    }
}
