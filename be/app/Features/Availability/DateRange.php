<?php

namespace App\Features\Availability;

use App\Shared\Http\ApiError;
use DateTimeImmutable;
use DateTimeZone;

final class DateRange
{
    public const MAX_DAYS = 31;

    private function __construct(
        public readonly DateTimeImmutable $start,
        public readonly DateTimeImmutable $end,
    ) {
    }

    public static function parse(mixed $from, mixed $to, DateTimeZone $zone): self
    {
        $start = self::day($from, $zone) ?? throw ApiError::invalid(['from' => 'Use a date such as 2026-01-31.']);
        $last = self::day($to, $zone) ?? throw ApiError::invalid(['to' => 'Use a date such as 2026-01-31.']);
        $days = (int) $start->diff($last)->format('%r%a');
        if ($days < 0 || $days >= self::MAX_DAYS) {
            throw ApiError::invalid(['to' => 'Choose a range of 1 to ' . self::MAX_DAYS . ' days.']);
        }

        return new self($start, $last->modify('+1 day'));
    }

    private static function day(mixed $value, DateTimeZone $zone): ?DateTimeImmutable
    {
        if (! is_string($value)) {
            return null;
        }
        $day = DateTimeImmutable::createFromFormat('!Y-m-d', $value, $zone);

        return $day !== false && $day->format('Y-m-d') === $value ? $day : null;
    }
}
