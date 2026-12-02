<?php

namespace App\EventSubscriber;

use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpKernel\Event\RequestEvent;

/** Ustawia język odpowiedzi API (komunikaty walidacji) z nagłówka Accept-Language: pl lub en. */
#[AsEventListener(event: RequestEvent::class, priority: 20)]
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
