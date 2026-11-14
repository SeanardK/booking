<?php

namespace Tests\Unit;

use App\Features\Bookings\BookingRules;
use App\Features\Resources\Resource;
use App\Shared\Http\ApiError;
use DateTimeImmutable;
use DateTimeZone;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class BookingRulesTest extends TestCase
{
    private const NOW = '2026-03-01T08:00:00+07:00';

    private function check(string $start, string $end): ?array
    {
        try {
            BookingRules::check(
                new DateTimeImmutable($start),
                new DateTimeImmutable($end),
                new Resource(1, 'Demo', '', '08:00', '18:00', true),
                new DateTimeImmutable(self::NOW),
                new DateTimeZone('Asia/Jakarta'),
            );
        } catch (ApiError $error) {
            return array_keys($error->fields);
        }

        return null;
    }

    public static function allowed(): array
    {
        return [
            'opening to four hours' => ['2026-03-02T08:00:00+07:00', '2026-03-02T12:00:00+07:00'],
            'up to closing' => ['2026-03-02T17:30:00+07:00', '2026-03-02T18:00:00+07:00'],
            'sent as utc' => ['2026-03-02T01:00:00Z', '2026-03-02T02:00:00Z'],
            'sixty days ahead' => ['2026-04-30T08:00:00+07:00', '2026-04-30T09:00:00+07:00'],
        ];
    }

    #[DataProvider('allowed')]
    public function testAccepts(string $start, string $end): void
    {
        self::assertNull($this->check($start, $end));
    }

    public static function refused(): array
    {
        return [
            'quarter hour' => ['2026-03-02T09:15:00+07:00', '2026-03-02T10:00:00+07:00', 'startsAt'],
            'odd seconds' => ['2026-03-02T09:00:00+07:00', '2026-03-02T10:00:30+07:00', 'endsAt'],
            'no length' => ['2026-03-02T09:00:00+07:00', '2026-03-02T09:00:00+07:00', 'endsAt'],
            'too long' => ['2026-03-02T09:00:00+07:00', '2026-03-02T13:30:00+07:00', 'endsAt'],
            'in the past' => ['2026-03-01T08:00:00+07:00', '2026-03-01T09:00:00+07:00', 'startsAt'],
            'too far ahead' => ['2026-05-01T09:00:00+07:00', '2026-05-01T10:00:00+07:00', 'startsAt'],
            'before opening' => ['2026-03-02T07:30:00+07:00', '2026-03-02T08:30:00+07:00', 'startsAt'],
            'after closing' => ['2026-03-02T17:30:00+07:00', '2026-03-02T18:30:00+07:00', 'startsAt'],
            'wrong offset puts it at night' => ['2026-03-02T09:00:00Z', '2026-03-02T18:00:00Z', 'endsAt'],
        ];
    }

    #[DataProvider('refused')]
    public function testRefuses(string $start, string $end, string $field): void
    {
        self::assertSame([$field], $this->check($start, $end));
    }

    public function testReadsOnlyRealMomentsWithAnOffset(): void
    {
        self::assertNotNull(BookingRules::moment('2026-03-02T09:00+07:00'));
        foreach (['2026-03-02 09:00', '2026-03-02T09:00', '2026-02-30T09:00:00Z', 'tomorrow', 5, null] as $value) {
            self::assertNull(BookingRules::moment($value), var_export($value, true));
        }
    }

    public function testSplitsIntoHalfHourSlots(): void
    {
        $slots = BookingRules::slots(new DateTimeImmutable('2026-03-02T01:00:00Z'), new DateTimeImmutable('2026-03-02T02:30:00Z'));

        self::assertSame(['01:00', '01:30', '02:00'], array_map(static fn ($slot) => $slot->format('H:i'), $slots));
    }
}
