<?php

namespace App\Tests\Security;

use App\Security\CsrfTokenService;
use PHPUnit\Framework\TestCase;
use Symfony\Component\HttpFoundation\Cookie;

final class CsrfTokenServiceTest extends TestCase
{
    private CsrfTokenService $service;

    protected function setUp(): void
    {
        $this->service = new CsrfTokenService('test-secret-key-for-hmac');
    }

    public function testGenerateAndValidateRoundTrip(): void
    {
        $token = $this->service->generateToken();

        self::assertMatchesRegularExpression('/\A[0-9a-f]{64}\.[0-9a-f]{64}\z/', $token);
        self::assertTrue($this->service->isValid($token, $token));
    }

    public function testGeneratesDistinctTokens(): void
    {
        self::assertNotSame($this->service->generateToken(), $this->service->generateToken());
    }

    public function testRejectsEmptyOrMismatchedTokens(): void
    {
        $token = $this->service->generateToken();
        $other = $this->service->generateToken();

        self::assertFalse($this->service->isValid(null, $token));
        self::assertFalse($this->service->isValid($token, null));
        self::assertFalse($this->service->isValid('', $token));
        self::assertFalse($this->service->isValid($token, ''));
        self::assertFalse($this->service->isValid($token, $other));
    }

    public function testRejectsForgedOrTamperedTokens(): void
    {
        $token = $this->service->generateToken();
        [$nonce, $sig] = explode('.', $token);
        $flippedSig = ('a' === $sig[0] ? 'b' : 'a').substr($sig, 1);
        $otherService = new CsrfTokenService('different-secret');
        $otherToken = $otherService->generateToken();

        self::assertFalse($this->service->isValid($nonce.'.'.$flippedSig, $nonce.'.'.$flippedSig));
        self::assertFalse($this->service->isValid($otherToken, $otherToken));
        self::assertFalse($this->service->isValid(str_repeat('a', 64).'.'.str_repeat('b', 64), str_repeat('a', 64).'.'.str_repeat('b', 64)));
        self::assertFalse($this->service->isValid('invalid-format', 'invalid-format'));
        self::assertFalse($this->service->isValid($token.'.extra', $token.'.extra'));
    }

    public function testCreateCookieSetsExpectedSecurityAttributes(): void
    {
        $token = $this->service->generateToken();

        $httpCookie = $this->service->createCookie($token, false);
        self::assertSame(CsrfTokenService::COOKIE_NAME, $httpCookie->getName());
        self::assertSame($token, $httpCookie->getValue());
        self::assertSame('/', $httpCookie->getPath());
        self::assertFalse($httpCookie->isHttpOnly(), 'Frontend JS musi móc odczytać token i wpisać go do nagłówka.');
        self::assertSame(Cookie::SAMESITE_LAX, $httpCookie->getSameSite());
        self::assertFalse($httpCookie->isSecure());

        $httpsCookie = $this->service->createCookie($token, true);
        self::assertTrue($httpsCookie->isSecure());
    }

    public function testEmptySecretFailsClosed(): void
    {
        $service = new CsrfTokenService('');

        $this->expectException(\LogicException::class);
        $service->generateToken();
    }
}
