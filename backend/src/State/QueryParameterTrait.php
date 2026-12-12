<?php

namespace App\State;

use ApiPlatform\Metadata\Operation;

/** Odczyt parametru zapytania zadeklarowanego jako QueryParameter (brak / pusty → null). */
trait QueryParameterTrait
{
    private static function queryParameter(Operation $operation, string $name): ?string
    {
        // Brak parametru w zapytaniu = obiekt ParameterNotFound, nie null.
        $value = $operation->getParameters()?->get($name)?->getValue(null);

        return \is_string($value) && '' !== $value ? $value : null;
    }
}
