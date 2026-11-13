<?php

namespace Tests\Support;

use DateTimeImmutable;
use DateTimeZone;

final class Bookings
{
    public static function day(int $ahead = 2): string
    {
        return (new DateTimeImmutable('now', new DateTimeZone('Asia/Jakarta')))->modify("+{$ahead} days")->format('Y-m-d');
    }

    public static function at(string $time, int $ahead = 2): string
    {
        return self::day($ahead) . "T{$time}:00+07:00";
    }

    public static function room(Client $admin, array $change = []): int
    {
        return $admin->post('/api/resources', $change + [
            'name' => 'Demo room',
            'description' => '',
            'opensAt' => '08:00',
            'closesAt' => '18:00',
        ])->data()['id'];
    }
}
