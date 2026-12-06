<?php

namespace App\Tests\Api;

use App\Entity\Activity;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\HttpKernelInterface;
use Symfony\Component\Validator\Validator\ValidatorInterface;

final class LocaleTest extends KernelTestCase
{
    private function message(?string $acceptLanguage): string
    {
        self::bootKernel();
        // Publiczna ścieżka: /api/activities wymaga logowania (firewall przerwałby kernel.request).
        $request = Request::create('/api/docs');
        // Request::create() domyślnie ustawia Accept-Language: en-us.
        null === $acceptLanguage
            ? $request->headers->remove('Accept-Language')
            : $request->headers->set('Accept-Language', $acceptLanguage);
        $request->headers->has('Accept-Language');
        self::getContainer()->get('event_dispatcher')->dispatch(
            new RequestEvent(self::$kernel, $request, HttpKernelInterface::MAIN_REQUEST),
            'kernel.request',
        );
        self::getContainer()->get('translator')->setLocale($request->getLocale());

        $violations = self::getContainer()->get(ValidatorInterface::class)->validate(new Activity());

        foreach ($violations as $v) {
            if ('' === $v->getPropertyPath() || null === $v->getPropertyPath()) {
                return (string) $v->getMessage();
            }
        }
        self::fail('Brak naruszenia na poziomie obiektu.');
    }

    public function testDefaultsToPolish(): void
    {
        self::assertSame('Podaj co najmniej jedną miarę aktywności.', $this->message(null));
    }

    public function testEnglishFromAcceptLanguage(): void
    {
        self::assertSame('Provide at least one activity measure.', $this->message('en-US,en;q=0.9'));
    }
}
