<?php

namespace App\Shared\Time;

use App\Shared\Config\Env;
use DateTimeImmutable;
use DateTimeZone;

final class Clock
{
    public const STORED = 'Y-m-d H:i:s';

    public static function zone(): DateTimeZone
    {
        return new DateTimeZone(Env::text('APP_TIMEZONE', 'Asia/Jakarta'));
    }

    public static function utc(): DateTimeZone
    {
        return new DateTimeZone('UTC');
    }

    public static function now(): DateTimeImmutable
    {
        return new DateTimeImmutable('now', self::utc());
    }

    public static function fromStored(string $value): DateTimeImmutable
    {
        return new DateTimeImmutable($value, self::utc());
    }

    public static function stored(DateTimeImmutable $moment): string
    {
        return $moment->setTimezone(self::utc())->format(self::STORED);
    }

    public static function iso(string $value): string
    {
        return self::fromStored($value)->format('Y-m-d\TH:i:s\Z');
    }
}
