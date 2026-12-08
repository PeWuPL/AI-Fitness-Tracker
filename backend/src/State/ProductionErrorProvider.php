<?php

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ApiResource\Error;
use ApiPlatform\State\ProviderInterface;
use Symfony\Component\DependencyInjection\Attribute\AsDecorator;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\DependencyInjection\Attribute\AutowireDecorated;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Validator\Exception\ValidationFailedException;
use Symfony\Contracts\Translation\TranslatorInterface;

/**
 * Maskuje szczegóły wyjątków API Platform w produkcji (debug=false): ukrywa surowe komunikaty 5xx i 4xx,
 * ślad stosu oraz opis JSON-LD; zachowuje komunikaty pól walidacji 422 (IK-6).
 *
 * @implements ProviderInterface<object>
 */
#[AsDecorator(decorates: 'api_platform.state.error_provider')]
final readonly class ProductionErrorProvider implements ProviderInterface
{
    public function __construct(
        #[AutowireDecorated]
        private ProviderInterface $inner,
        private TranslatorInterface $translator,
        #[Autowire('%kernel.debug%')]
        private bool $debug,
    ) {
    }

    public function provide(Operation $operation, array $uriVariables = [], array $context = []): object|array|null
    {
        $result = $this->inner->provide($operation, $uriVariables, $context);

        // W dev/test (debug=true) i dla zasobów spoza Error (np. ValidationException) nie maskujemy.
        if ($this->debug || !$result instanceof Error) {
            return $result;
        }

        $status = $result->getStatus() ?? Response::HTTP_INTERNAL_SERVER_ERROR;
        $request = $context['request'] ?? null;
        $exception = $request instanceof Request ? $request->attributes->get('exception') : null;

        // Czyścimy ślad, instance i surowy opis (getDescription() inaczej zwracałby detal wyjątku).
        $result->originalTrace = null;
        $result->setDescription(null);
        $result->setInstance(null);

        // Walidacja 422 (#[MapRequestPayload]) niesie bezpieczne komunikaty pól — nie nadpisujemy jej ogólnym błędem.
        if (Response::HTTP_UNPROCESSABLE_ENTITY === $status
            && $exception instanceof \Throwable
            && $exception->getPrevious() instanceof ValidationFailedException
        ) {
            return $result;
        }

        $locale = $request instanceof Request ? $request->getLocale() : null;
        $result->setTitle($this->translateStatusKey($status, 'title', $locale));
        $result->setDetail($this->translateStatusKey($status, 'detail', $locale));

        return $result;
    }

    private function translateStatusKey(int $status, string $part, ?string $locale): string
    {
        $group = match (true) {
            $status >= 500 => '5xx',
            \in_array($status, [400, 401, 403, 404, 405, 415, 429], true) => (string) $status,
            default => '4xx',
        };

        return $this->translator->trans("error.{$group}.{$part}", [], 'messages', $locale);
    }
}

