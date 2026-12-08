<?php

namespace App\EventListener;

use Lexik\Bundle\JWTAuthenticationBundle\Event\AuthenticationFailureEvent;
use Lexik\Bundle\JWTAuthenticationBundle\Events;
use Lexik\Bundle\JWTAuthenticationBundle\Response\JWTAuthenticationFailureResponse;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Security\Core\Exception\TooManyLoginAttemptsAuthenticationException;

/**
 * Czasowa blokada logowania (WF-1.5) jako 429 zamiast 401 — frontend odróżnia ją od błędnych danych.
 */
#[AsEventListener(event: Events::AUTHENTICATION_FAILURE)]
final class LoginThrottledListener
{
    public function __invoke(AuthenticationFailureEvent $event): void
    {
        $response = $event->getResponse();
        if (!$event->getException() instanceof TooManyLoginAttemptsAuthenticationException
            || !$response instanceof JWTAuthenticationFailureResponse) {
            return;
        }

        $event->setResponse(new JWTAuthenticationFailureResponse(
            $response->getMessage(),
            Response::HTTP_TOO_MANY_REQUESTS,
        ));
    }
}
