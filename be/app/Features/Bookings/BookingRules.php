<?php

namespace App\Features\Bookings;

use App\Features\Resources\Resource;
use App\Shared\Http\ApiError;
use DateTimeImmutable;
use DateTimeZone;

final class BookingRules
{
    public const SLOT_MINUTES = 30;
    public const MAX_MINUTES = 240;
    public const MAX_DAYS_AHEAD = 60;

    public static function moment(mixed $value): ?DateTimeImmutable
    {
        $pattern = '/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})$/D';
        if (! is_string($value) || preg_match($pattern, $value) !== 1) {
            return null;
        }

        try {
            $moment = new DateTimeImmutable($value);
        } catch (\Exception) {
            return null;
        }

        return str_starts_with($moment->format('Y-m-d\TH:i:s'), substr($value, 0, 16)) ? $moment : null;
    }

    public static function check(
        DateTimeImmutable $start,
        DateTimeImmutable $end,
        Resource $resource,
        DateTimeImmutable $now,
        DateTimeZone $zone,
    ): void {
        $localStart = $start->setTimezone($zone);
        $localEnd = $end->setTimezone($zone);
        $minutes = intdiv($end->getTimestamp() - $start->getTimestamp(), 60);

        $fail = static fn (string $field, string $message) => throw ApiError::invalid([$field => $message]);

        foreach (['startsAt' => $localStart, 'endsAt' => $localEnd] as $field => $moment) {
            if ((int) $moment->format('i') % self::SLOT_MINUTES !== 0 || $moment->format('s') !== '00') {
                $fail($field, 'Use a time on the hour or half hour.');
            }
        }
        if ($minutes <= 0) {
            $fail('endsAt', 'The end must be after the start.');
        }
        if ($minutes > self::MAX_MINUTES) {
            $fail('endsAt', 'A booking can last at most 4 hours.');
        }
        if ($start <= $now) {
            $fail('startsAt', 'Choose a time in the future.');
        }
        if ($start > $now->modify('+' . self::MAX_DAYS_AHEAD . ' days')) {
            $fail('startsAt', 'Bookings open ' . self::MAX_DAYS_AHEAD . ' days ahead.');
        }
        if (
            $localStart->format('Y-m-d') !== $localEnd->format('Y-m-d')
            || $localStart->format('H:i') < $resource->opensAt
            || $localEnd->format('H:i') > $resource->closesAt
        ) {
            $fail('startsAt', "This room is open from {$resource->opensAt} to {$resource->closesAt}.");
        }
    }

    public static function slots(DateTimeImmutable $start, DateTimeImmutable $end): array
    {
        $slots = [];
        for ($slot = $start; $slot < $end; $slot = $slot->modify('+' . self::SLOT_MINUTES . ' minutes')) {
            $slots[] = $slot;
        }

        return $slots;
    }
}
