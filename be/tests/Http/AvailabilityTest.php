<?php

namespace Tests\Http;

use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Support\Bookings;
use Tests\Support\Server;

final class AvailabilityTest extends ApiTestCase
{
    private function insert(int $room, string $email, string $startsUtc, string $endsUtc, string $status = 'confirmed'): void
    {
        $database = Server::database();
        $database->query("INSERT INTO bookings (resource_id, user_id, starts_at, ends_at, status, created_at)
            SELECT {$room}, id, '{$startsUtc}', '{$endsUtc}', '{$status}', UTC_TIMESTAMP() FROM users WHERE email = '{$email}'");
    }

    public function testShowsTakenWindowsWithoutNamingOtherPeople(): void
    {
        $admin = $this->admin();
        $ana = $this->user('demo-ana');
        $budi = $this->user('demo-budi');
        $room = Bookings::room($admin);
        $this->insert($room, 'demo-ana@example.test', '2026-03-02 01:00:00', '2026-03-02 02:00:00');
        $this->insert($room, 'demo-budi@example.test', '2026-03-02 03:00:00', '2026-03-02 04:00:00');
        $this->insert($room, 'demo-budi@example.test', '2026-03-02 05:00:00', '2026-03-02 06:00:00', 'cancelled');
        $path = "/api/resources/{$room}/availability?from=2026-03-02&to=2026-03-02";

        $data = $ana->get($path)->data();
        $asAdmin = $admin->get($path)->data()['windows'];

        self::assertSame('Asia/Jakarta', $data['timezone']);
        self::assertSame('Demo room', $data['resource']['name']);
        self::assertSame(['2026-03-02T01:00:00Z', '2026-03-02T03:00:00Z'], array_column($data['windows'], 'startsAt'));
        self::assertSame([true, false], array_column($data['windows'], 'mine'));
        self::assertArrayHasKey('bookingId', $data['windows'][0]);
        self::assertSame(['startsAt', 'endsAt', 'mine'], array_keys($data['windows'][1]));
        self::assertSame(['demo-ana', 'demo-budi'], array_column($asAdmin, 'bookedBy'));
        self::assertCount(2, $budi->get($path)->data()['windows']);
    }

    public function testCutsTheRangeByLocalDays(): void
    {
        $admin = $this->admin();
        $this->user('demo-ana');
        $room = Bookings::room($admin, ['opensAt' => '00:00', 'closesAt' => '23:30']);
        $this->insert($room, 'demo-ana@example.test', '2026-03-01 17:00:00', '2026-03-01 18:00:00');
        $this->insert($room, 'demo-ana@example.test', '2026-03-02 17:00:00', '2026-03-02 18:00:00');

        $windows = $admin->get("/api/resources/{$room}/availability?from=2026-03-02&to=2026-03-02")->data()['windows'];

        self::assertSame(['2026-03-01T17:00:00Z'], array_column($windows, 'startsAt'));
    }

    public static function badRanges(): array
    {
        return [
            'missing' => [''],
            'not a date' => ['?from=today&to=today'],
            'impossible day' => ['?from=2026-02-30&to=2026-03-01'],
            'backwards' => ['?from=2026-03-02&to=2026-03-01'],
            'too long' => ['?from=2026-03-01&to=2026-04-01'],
            'list' => ['?from[]=2026-03-01&to=2026-03-01'],
        ];
    }

    #[DataProvider('badRanges')]
    public function testRefusesBadRanges(string $query): void
    {
        $admin = $this->admin();
        $room = Bookings::room($admin);

        self::assertSame(422, $admin->get("/api/resources/{$room}/availability{$query}")->status);
    }

    public function testHidesInactiveAndMissingRoomsAndNeedsASession(): void
    {
        $admin = $this->admin();
        $room = Bookings::room($admin, ['active' => false]);
        $query = '/availability?from=2026-03-01&to=2026-03-01';

        self::assertSame(404, $this->user()->get("/api/resources/{$room}{$query}")->status);
        self::assertSame(404, $admin->get("/api/resources/999999{$query}")->status);
        self::assertSame(401, $this->visitor()->get("/api/resources/{$room}{$query}")->status);
    }
}
