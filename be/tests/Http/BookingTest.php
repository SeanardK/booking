<?php

namespace Tests\Http;

use Tests\Support\Bookings;
use Tests\Support\Client;
use Tests\Support\Server;

final class BookingTest extends ApiTestCase
{
    private function book(Client $client, int $room, string $from, string $to)
    {
        return $client->post('/api/bookings', [
            'resourceId' => $room,
            'startsAt' => Bookings::at($from),
            'endsAt' => Bookings::at($to),
        ]);
    }

    private function rows(string $table): int
    {
        return (int) Server::database()->query("SELECT COUNT(*) FROM {$table}")->fetch_row()[0];
    }

    public function testBooksAFreeTime(): void
    {
        $room = Bookings::room($this->admin());
        $ana = $this->user();

        $reply = $this->book($ana, $room, '09:00', '10:30');

        self::assertSame(201, $reply->status, $reply->raw);
        self::assertSame('Demo room', $reply->data()['resourceName']);
        self::assertSame('confirmed', $reply->data()['status']);
        self::assertStringEndsWith('T02:00:00Z', $reply->data()['startsAt']);
        self::assertArrayNotHasKey('user', $reply->data());
        self::assertSame(3, $this->rows('booking_slots'));
    }

    public function testRefusesEveryKindOfOverlapAndAllowsTouchingTimes(): void
    {
        $admin = $this->admin();
        $room = Bookings::room($admin);
        $other = Bookings::room($admin, ['name' => 'Second room']);
        $ana = $this->user();
        $this->book($ana, $room, '10:00', '12:00');

        foreach ([['10:00', '12:00'], ['09:30', '10:30'], ['11:30', '12:30'], ['10:30', '11:00'], ['09:00', '13:00']] as [$from, $to]) {
            $reply = $this->book($ana, $room, $from, $to);
            self::assertSame([409, 'ERR_CONFLICT'], [$reply->status, $reply->code()], "{$from}-{$to}");
        }

        self::assertSame(201, $this->book($ana, $room, '09:00', '10:00')->status);
        self::assertSame(201, $this->book($ana, $room, '12:00', '13:00')->status);
        self::assertSame(201, $this->book($ana, $other, '10:00', '12:00')->status);
    }

    public function testOnlyOneOfManySimultaneousRequestsWins(): void
    {
        $room = Bookings::room($this->admin());
        $windows = [['10:00', '11:30'], ['10:30', '11:30'], ['11:00', '12:00'], ['11:00', '11:30']];
        $multi = curl_multi_init();
        $requests = [];
        foreach (range(0, 7) as $number) {
            $client = $this->user("demo-{$number}");
            [$from, $to] = $windows[$number % count($windows)];
            [$handle, $headers] = $client->prepare('POST', '/api/bookings', [
                'resourceId' => $room,
                'startsAt' => Bookings::at($from),
                'endsAt' => Bookings::at($to),
            ]);
            curl_multi_add_handle($multi, $handle);
            $requests[] = [$client, $handle, $headers];
        }

        do {
            curl_multi_exec($multi, $running);
            curl_multi_select($multi);
        } while ($running > 0);

        $statuses = array_map(
            static fn (array $request) => $request[0]->read($request[1], (string) curl_multi_getcontent($request[1]), $request[2])->status,
            $requests,
        );
        sort($statuses);

        self::assertSame([201, 409, 409, 409, 409, 409, 409, 409], $statuses);
        self::assertSame(1, $this->rows('bookings'));
    }

    public function testTheDatabaseItselfRefusesATakenSlot(): void
    {
        $room = Bookings::room($this->admin());
        $this->book($this->user(), $room, '09:00', '10:00');
        $database = Server::database();
        $slot = $database->query('SELECT resource_id, slot_start, booking_id FROM booking_slots LIMIT 1')->fetch_row();

        $this->expectException(\mysqli_sql_exception::class);
        $database->query("INSERT INTO booking_slots VALUES ({$slot[0]}, '{$slot[1]}', {$slot[2]})");
    }

    public function testValidatesTheRequestAndStoresNothing(): void
    {
        $admin = $this->admin();
        $closed = Bookings::room($admin, ['active' => false]);
        $room = Bookings::room($admin, ['name' => 'Open room']);
        $ana = $this->user();
        $valid = ['resourceId' => $room, 'startsAt' => Bookings::at('09:00'), 'endsAt' => Bookings::at('10:00')];
        $cases = [
            'resourceId' => [['resourceId' => (string) $room], ['resourceId' => $closed], ['resourceId' => 999999]],
            'startsAt' => [['startsAt' => 'soon'], ['startsAt' => Bookings::at('07:00')]],
            'endsAt' => [['endsAt' => Bookings::at('08:00')]],
            'userId' => [['userId' => 1]],
        ];

        foreach ($cases as $field => $changes) {
            foreach ($changes as $change) {
                $reply = $ana->post('/api/bookings', $change + $valid);
                self::assertSame(422, $reply->status, $reply->raw);
                self::assertArrayHasKey($field, $reply->json['fields']);
            }
        }
        self::assertSame(0, $this->rows('bookings'));
    }

    public function testNeedsASessionAndToken(): void
    {
        $room = Bookings::room($this->admin());
        $ana = $this->user();
        $ana->token = null;

        self::assertSame(401, $this->book($this->visitor(), $room, '09:00', '10:00')->status);
        self::assertSame(403, $this->book($ana, $room, '09:00', '10:00')->status);
        self::assertSame(0, $this->rows('bookings'));
    }

    public function testKeepsARoomThatHasBookings(): void
    {
        $admin = $this->admin();
        $room = Bookings::room($admin);
        $this->book($this->user(), $room, '09:00', '10:00');

        self::assertSame(409, $admin->delete("/api/resources/{$room}")->status);
        self::assertSame(200, $admin->patch("/api/resources/{$room}", ['active' => false])->status);
    }
}
