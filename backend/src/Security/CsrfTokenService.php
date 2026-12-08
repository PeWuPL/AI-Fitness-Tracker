<?php

namespace App\Security;

use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\HttpFoundation\Cookie;

/**
 * Bezstanowe tokeny CSRF (wzorzec double-submit cookie) z podpisem HMAC-SHA256.
 * Serwer nie utrzymuje sesji — weryfikuje zgodność ciasteczka z nagłówkiem oraz podpis HMAC.
 */
final readonly class CsrfTokenService
{
    public const COOKIE_NAME = 'XSRF-TOKEN';
    public const HEADER_NAME = 'X-CSRF-Token';

    public function __construct(
        #[Autowire('%kernel.secret%')]
        private string $secret,
    ) {
    }

    /**
     * Generuje nowy token w formacie "<nonce_hex>.<hmac_sha256_hex>".
     */
    public function generateToken(): string
    {
        $nonce = bin2hex(random_bytes(32));

        return $nonce.'.'.$this->sign($nonce);
    }

    /**
     * Weryfikuje w stałym czasie zgodność tokena z ciasteczka i nagłówka oraz podpis HMAC.
     */
    public function isValid(?string $cookieToken, ?string $headerToken): bool
    {
        if (null === $cookieToken || null === $headerToken || '' === $cookieToken || '' === $headerToken) {
            return false;
        }

        // Token w ciasteczku i nagłówku musi być identyczny (double-submit cookie).
        if (!hash_equals($cookieToken, $headerToken)) {
            return false;
        }

        $parts = explode('.', $headerToken, 3);
        if (2 !== \count($parts)) {
            return false;
        }

        [$nonce, $signature] = $parts;
        // Stały format 64 znaków hex (32 bajty nonce oraz 32 bajty skrótu SHA-256).
        if (1 !== preg_match('/\A[0-9a-f]{64}\z/', $nonce) || 1 !== preg_match('/\A[0-9a-f]{64}\z/', $signature)) {
            return false;
        }

        // Podpis HMAC wiąże token z sekretem aplikacji — uniemożliwia użycie podstawionego ciasteczka.
        return hash_equals($this->sign($nonce), $signature);
    }

    /**
     * Tworzy ciasteczko XSRF-TOKEN z SameSite=Lax i httpOnly=false (czytelne dla JS w przeglądarce).
     */
    public function createCookie(string $token, bool $secure): Cookie
    {
        return new Cookie(
            name: self::COOKIE_NAME,
            value: $token,
            path: '/',
            secure: $secure,
            httpOnly: false,
            sameSite: Cookie::SAMESITE_LAX,
        );
    }

    private function sign(string $nonce): string
    {
        if ('' === $this->secret) {
            throw new \LogicException('APP_SECRET nie może być pusty przy podpisywaniu tokenów CSRF.');
        }

        return hash_hmac('sha256', $nonce, $this->secret);
    }
}
