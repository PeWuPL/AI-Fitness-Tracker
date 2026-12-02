<?php

namespace App;

use Symfony\Bundle\FrameworkBundle\Kernel\MicroKernelTrait;
use Symfony\Component\HttpKernel\Kernel as BaseKernel;

class Kernel extends BaseKernel
{
    use MicroKernelTrait;

    /** Czas aktywności jest lokalny, bez strefy (WIL-2) — jedna strefa dla walidacji, filtrów i fixtures. */
    public const TIMEZONE = 'Europe/Warsaw';

    public function boot(): void
    {
        date_default_timezone_set(self::TIMEZONE);
        parent::boot();
    }

    /**
     * @return list<string> An array of allowed values for APP_ENV
     */
    private function getAllowedEnvs(): array
    {
        return ['prod', 'dev', 'test'];
    }
}
