<?php

namespace App\Tests\Api;

use App\Security\CsrfTokenService;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;

/**
 * Pomocnik dla testów funkcjonalnych API: pobiera podpisany token CSRF i utrzymuje ciasteczko XSRF-TOKEN.
 */
trait CsrfTestTrait
{
    private function csrfToken(KernelBrowser $client): string
    {
        $existing = $client->getCookieJar()->get(CsrfTokenService::COOKIE_NAME);
        if (null !== $existing && '' !== $existing->getValue()) {
            return $existing->getValue();
        }

        $client->request('GET', '/api/csrf-token');
        self::assertResponseIsSuccessful();

        $cookie = $client->getCookieJar()->get(CsrfTokenService::COOKIE_NAME);
        self::assertNotNull($cookie, 'Endpoint /api/csrf-token powinien ustawić ciasteczko XSRF-TOKEN.');

        return $cookie->getValue();
    }

    /** @return array<string, string> Nagłówek X-CSRF-Token gotowy do przekazania w tablicy $server klienta. */
    private function csrfHeader(KernelBrowser $client): array
    {
        return ['HTTP_X_CSRF_TOKEN' => $this->csrfToken($client)];
    }
}
