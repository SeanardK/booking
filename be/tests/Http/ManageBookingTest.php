<?php

namespace Tests\Http;

use Tests\Support\Bookings;
use Tests\Support\Client;
use Tests\Support\Server;

final class ManageBookingTest extends ApiTestCase
{
    private int $room;

    protected function setUp(): void
    {
        parent::setUp();
        $this->room = Bookings::room($this->admin());
    }

    private function book(Client $client, string $from = '09:00', string $to = '10:00', int $ahead = 2): int
    {
        $reply = $client->post('/api/bookings', [
            'resourceId' => $this->room,
            'startsAt' => Bookings::at($from, $ahead),
            'endsAt' => Bookings::at($to, $ahead),
        ]);
        self::assertSame(201, $reply->status, $reply->raw);

        return $reply->data()['id'];
    }

    private function started(int $id): void
    {
        $database = Server::database();
        $database->query("DELETE FROM booking_slots WHERE booking_id = {$id}");
        $database->query("UPDATE bookings SET starts_at = UTC_TIMESTAMP() - INTERVAL 2 HOUR,
            ends_at = UTC_TIMESTAMP() - INTERVAL 1 HOUR WHERE id = {$id}");
    }

    private function signedIn(): Client
    {
        $client = $this->visitor();
        $reply = $client->post('/api/auth/login', ['email' => 'demo-admin@example.test', 'password' => self::PASSWORD]);
        $client->token = $reply->data()['csrfToken'];

        return $client;
    }

    public function testCancellingFreesTheTime(): void
    {
        $ana = $this->user();
        $id = $this->book($ana);

        $reply = $ana->post("/api/bookings/{$id}/cancel");

        self::assertSame(200, $reply->status, $reply->raw);
        self::assertSame('cancelled', $reply->data()['status']);
        self::assertSame(409, $ana->post("/api/bookings/{$id}/cancel")->status);
        $this->book($this->user('demo-budi'));
    }

    public function testOnlyTheOwnerOrAnAdminCancels(): void
    {
        $ana = $this->user();
        $id = $this->book($ana);

        self::assertSame(404, $this->user('demo-budi')->post("/api/bookings/{$id}/cancel")->status);
        self::assertSame(401, $this->visitor()->post("/api/bookings/{$id}/cancel")->status);
        self::assertSame('confirmed', $ana->get('/api/bookings')->data()[0]['status']);
        self::assertSame(200, $this->signedIn()->post("/api/bookings/{$id}/cancel")->status);
    }

    public function testCannotCancelSomethingThatHasStarted(): void
    {
        $ana = $this->user();
        $id = $this->book($ana);
        $this->started($id);

        self::assertSame(409, $ana->post("/api/bookings/{$id}/cancel")->status);
        self::assertSame(409, $this->signedIn()->post("/api/bookings/{$id}/cancel")->status);
    }

    public function testListsUpcomingAndPastOfOneAccount(): void
    {
        $ana = $this->user();
        $later = $this->book($ana, ahead: 3);
        $sooner = $this->book($ana);
        $cancelled = $this->book($ana, '11:00', '12:00');
        $ana->post("/api/bookings/{$cancelled}/cancel");
        $done = $this->book($ana, '13:00', '14:00');
        $this->started($done);
        $this->book($this->user('demo-budi'), '15:00', '16:00');

        $upcoming = $ana->get('/api/bookings');
        $past = $ana->get('/api/bookings?scope=past');

        self::assertSame([$sooner, $later], array_column($upcoming->data(), 'id'));
        self::assertSame([$cancelled, $done], array_column($past->data(), 'id'));
        self::assertSame(['page' => 1, 'limit' => 20, 'total' => 2], $upcoming->json['meta']);
        self::assertArrayNotHasKey('user', $upcoming->data()[0]);
        self::assertSame([$later], array_column($ana->get('/api/bookings?limit=1&page=2')->data(), 'id'));
        self::assertSame(100, $ana->get('/api/bookings?limit=500')->json['meta']['limit']);
    }

    public function testShowsEveryoneToAdminsOnly(): void
    {
        $this->book($this->user());

        $all = $this->signedIn()->get('/api/bookings?all=1');

        self::assertSame('demo-ana', $all->data()[0]['user']['name']);
        self::assertSame(403, $this->user('demo-budi')->get('/api/bookings?all=1')->status);
        self::assertSame(401, $this->visitor()->get('/api/bookings')->status);
        foreach (['scope=all', 'page=0', 'limit=x', 'page[]=1'] as $query) {
            self::assertSame(422, $this->signedIn()->get("/api/bookings?{$query}")->status, $query);
        }
    }
}
