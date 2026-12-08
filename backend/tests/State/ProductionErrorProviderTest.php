<?php

namespace App\Tests\State;

use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ApiResource\Error;
use ApiPlatform\State\ProviderInterface;
use App\State\ProductionErrorProvider;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Exception\UnprocessableEntityHttpException;
use Symfony\Component\Validator\ConstraintViolationList;
use Symfony\Component\Validator\Exception\ValidationFailedException;
use Symfony\Contracts\Translation\TranslatorInterface;

/** Testy jednostkowe ProductionErrorProvider: maskowanie 5xx/4xx w debug=false i zachowanie walidacji 422. */
final class ProductionErrorProviderTest extends KernelTestCase
{
    private TranslatorInterface $translator;

    protected function setUp(): void
    {
        self::bootKernel();
        $this->translator = self::getContainer()->get(TranslatorInterface::class);
    }

    /** @param Error $error */
    private function runProvider(Error $error, bool $debug, ?Request $request = null): mixed
    {
        $inner = new class($error) implements ProviderInterface {
            public function __construct(private readonly Error $error)
            {
            }

            public function provide(Operation $operation, array $uriVariables = [], array $context = []): object
            {
                return $this->error;
            }
        };

        $provider = new ProductionErrorProvider($inner, $this->translator, $debug);

        return $provider->provide(new Get(), [], $request ? ['request' => $request] : []);
    }

    public function testMasks5xxTechnicalDetailsAndTraceWhenDebugDisabled(): void
    {
        $exception = new \RuntimeException('SQLSTATE[HY000]: General error in /app/var/data_prod.db');
        $error = Error::createFromException($exception, 500);
        $error->setInstance('/api/activities/1');
        $error->setDescription('SQLSTATE[HY000]: General error in /app/var/data_prod.db');

        $request = Request::create('/api/activities/1');
        $request->setLocale('pl');

        $result = $this->runProvider($error, false, $request);

        self::assertInstanceOf(Error::class, $result);
        self::assertSame('Błąd serwera', $result->getTitle());
        self::assertSame('Wystąpił wewnętrzny błąd serwera.', $result->getDetail());
        self::assertSame('Wystąpił wewnętrzny błąd serwera.', $result->getDescription());
        self::assertNull($result->originalTrace);
        self::assertNull($result->getInstance());
    }

    public function testMasksRaw4xxMessagesInPolishAndEnglish(): void
    {
        $cases = [
            [400, 'Failed to denormalize "App\\Entity\\Activity"', 'pl', 'Nieprawidłowe żądanie.'],
            [400, 'Failed to denormalize "App\\Entity\\Activity"', 'en', 'Invalid request.'],
            [403, 'Access denied for App\\Security\\OwnerVoter', 'pl', 'Brak uprawnień do wykonania tej operacji.'],
            [404, 'Item not found for "/api/exercise_types/999".', 'pl', 'Nie znaleziono zasobu.'],
            [404, 'Item not found for "/api/exercise_types/999".', 'en', 'Resource not found.'],
            [405, 'No route found for "GET /api/login": Method Not Allowed', 'pl', 'Niedozwolona metoda HTTP.'],
            [415, 'Unsupported format "text/plain"', 'en', 'Unsupported content type.'],
            [429, 'Rate limit exceeded for key 127.0.0.1', 'pl', 'Zbyt wiele żądań. Spróbuj ponownie później.'],
            [418, 'Internal teapot detail', 'en', 'The request could not be processed.'],
        ];

        foreach ($cases as [$status, $rawMessage, $locale, $expectedDetail]) {
            $error = Error::createFromException(new \RuntimeException($rawMessage), $status);
            $request = Request::create('/api/test');
            $request->setLocale($locale);

            $result = $this->runProvider($error, false, $request);

            self::assertInstanceOf(Error::class, $result);
            self::assertSame($expectedDetail, $result->getDetail());
            self::assertStringNotContainsString($rawMessage, (string) $result->getDetail());
            self::assertNull($result->originalTrace);
        }
    }

    public function testPreserves422ValidationFailedMessage(): void
    {
        $validationException = new ValidationFailedException(new \stdClass(), new ConstraintViolationList());
        $httpException = new UnprocessableEntityHttpException('email: Nieprawidłowy adres e-mail.', $validationException);
        $error = Error::createFromException($httpException, 422);

        $request = Request::create('/api/test');
        $request->setLocale('pl');
        $request->attributes->set('exception', $httpException);

        $result = $this->runProvider($error, false, $request);

        self::assertInstanceOf(Error::class, $result);
        self::assertSame('email: Nieprawidłowy adres e-mail.', $result->getDetail());
        self::assertNull($result->originalTrace);
    }

    public function testLeavesErrorUntouchedWhenDebugEnabled(): void
    {
        $raw = 'SQLSTATE[HY000]: szczegół deweloperski';
        $error = Error::createFromException(new \RuntimeException($raw), 500);
        $request = Request::create('/api/test');
        $request->setLocale('pl');

        $result = $this->runProvider($error, true, $request);

        self::assertInstanceOf(Error::class, $result);
        self::assertSame($raw, $result->getDetail());
        self::assertNotNull($result->originalTrace);
    }
}
