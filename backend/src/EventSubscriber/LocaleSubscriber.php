<?php

namespace App\EventSubscriber;

use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpKernel\Event\RequestEvent;

/**
 * Ustawia język żądania (pl/en) z Accept-Language.
 * Zmiana priorytetu z 20 na 40 (> RouterListener 32): przy 20 błędy 404/405 z routingu omijały ustawienie języka.
 */
#[AsEventListener(event: RequestEvent::class, priority: 40)]
final class LocaleSubscriber
{
    /** @param string[] $enabledLocales */
    public function __construct(private readonly array $enabledLocales = ['pl', 'en'])
    {
    }

    public function __invoke(RequestEvent $event): void
    {
        if (!$event->isMainRequest()) {
            return;
        }

        $request = $event->getRequest();
        $locale = $request->getPreferredLanguage($this->enabledLocales);
        if (null !== $locale) {
            $request->setLocale($locale);
        }
    }
}
