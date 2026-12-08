<?php

namespace App\EventListener;

use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Security\Http\Event\LogoutEvent;

/**
 * Wylogowanie w API: 204 zamiast domyślnego przekierowania.
 * Ciasteczko BEARER usuwa firewall (logout.delete_cookies), token blokuje lexik (blocklist_token).
 * Priorytet > 64: przed DefaultLogoutListener, który ustawiłby przekierowanie.
 */
#[AsEventListener(event: LogoutEvent::class, priority: 100)]
final class LogoutListener
{
    public function __invoke(LogoutEvent $event): void
    {
        $event->setResponse(new Response(status: Response::HTTP_NO_CONTENT));
    }
}
