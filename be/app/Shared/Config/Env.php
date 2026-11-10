<?php

namespace App\Shared\Config;

use RuntimeException;

final class Env
{
    public static function required(string $name): string
    {
        $value = self::text($name, '');
        if ($value === '') {
            throw new RuntimeException("Environment variable {$name} is required.");
        }

        return $value;
    }

    public static function text(string $name, string $fallback): string
    {
        $value = getenv($name);

        return $value === false || $value === '' ? $fallback : $value;
    }

    public static function flag(string $name, bool $fallback): bool
    {
        $value = self::text($name, $fallback ? 'true' : 'false');

        return $value === 'true';
    }

    public static function whole(string $name, int $fallback): int
    {
        $value = self::text($name, (string) $fallback);
        if (! ctype_digit($value)) {
            throw new RuntimeException("Environment variable {$name} must be a whole number.");
        }

        return (int) $value;
    }
}
