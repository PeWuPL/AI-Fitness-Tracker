<?php

namespace App\Controller;

use App\Security\CsrfTokenService;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;

/**
 * Wystawia bezstanowy token CSRF (ciasteczko XSRF-TOKEN + wartość JSON) dla żądań modyfikujących API.
 */
final class CsrfTokenController extends AbstractController
{
    #[Route('/api/csrf-token', name: 'api_csrf_token', methods: ['GET'])]
    public function __invoke(Request $request, CsrfTokenService $csrfTokens): JsonResponse
    {
        $token = $csrfTokens->generateToken();
        $response = $this->json(['csrfToken' => $token]);

        // Wyłączamy cache pośredni dla tokena i ustawiamy ciasteczko XSRF-TOKEN (SameSite=Lax, httpOnly=false).
        $response->headers->set('Cache-Control', 'no-store, private');
        $response->headers->setCookie($csrfTokens->createCookie($token, $request->isSecure()));

        return $response;
    }
}
