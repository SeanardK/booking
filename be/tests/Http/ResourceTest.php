<?php

namespace Tests\Http;

use PHPUnit\Framework\Attributes\DataProvider;

final class ResourceTest extends ApiTestCase
{
    private const ROOM = ['name' => 'Demo room', 'description' => 'Six seats', 'opensAt' => '08:00', 'closesAt' => '18:00'];

    public function testAdminCreatesAndEditsARoom(): void
    {
        $admin = $this->admin();

        $created = $admin->post('/api/resources', self::ROOM);
        $saved = $admin->patch("/api/resources/{$created->data()['id']}", ['closesAt' => '20:30']);

        self::assertSame(201, $created->status, $created->raw);
        self::assertSame(self::ROOM + ['active' => true], array_diff_key($created->data(), ['id' => 0]));
        self::assertSame(['08:00', '20:30', 'Six seats'], [
            $saved->data()['opensAt'], $saved->data()['closesAt'], $saved->data()['description'],
        ]);
    }

    public function testHidesInactiveRoomsFromUsers(): void
    {
        $admin = $this->admin();
        $admin->post('/api/resources', self::ROOM);
        $admin->post('/api/resources', ['name' => 'Closed room', 'active' => false] + self::ROOM);

        $names = static fn ($reply) => array_column($reply->data(), 'name');

        self::assertSame(['Closed room', 'Demo room'], $names($admin->get('/api/resources')));
        self::assertSame(['Demo room'], $names($this->user()->get('/api/resources')));
    }

    public function testOnlyAdminsChangeRooms(): void
    {
        $admin = $this->admin();
        $id = $admin->post('/api/resources', self::ROOM)->data()['id'];

        foreach ([[$this->visitor(), 401], [$this->user(), 403]] as [$client, $status]) {
            self::assertSame($status, $client->post('/api/resources', ['name' => 'Other'] + self::ROOM)->status);
            self::assertSame($status, $client->patch("/api/resources/{$id}", ['name' => 'Taken'])->status);
            self::assertSame($status, $client->delete("/api/resources/{$id}")->status);
        }

        self::assertSame(['Demo room'], array_column($admin->get('/api/resources')->data(), 'name'));
    }

    public function testNeedsASessionToList(): void
    {
        self::assertSame(401, $this->visitor()->get('/api/resources')->status);
    }

    public static function badRooms(): array
    {
        return [
            'no name' => [['name' => ''], 'name'],
            'odd minute' => [['opensAt' => '08:15'], 'opensAt'],
            'not a time' => [['closesAt' => '25:00'], 'closesAt'],
            'closes first' => [['closesAt' => '07:00'], 'closesAt'],
            'active as text' => [['active' => 'yes'], 'active'],
            'chosen id' => [['id' => 99], 'id'],
        ];
    }

    #[DataProvider('badRooms')]
    public function testValidatesRooms(array $change, string $field): void
    {
        $reply = $this->admin()->post('/api/resources', $change + self::ROOM);

        self::assertSame(422, $reply->status, $reply->raw);
        self::assertArrayHasKey($field, $reply->json['fields']);
    }

    public function testKeepsNamesUniqueAndDeletes(): void
    {
        $admin = $this->admin();
        $id = $admin->post('/api/resources', self::ROOM)->data()['id'];

        self::assertArrayHasKey('name', $admin->post('/api/resources', self::ROOM)->json['fields']);
        self::assertSame(200, $admin->delete("/api/resources/{$id}")->status);
        self::assertSame(404, $admin->delete("/api/resources/{$id}")->status);
        self::assertSame(404, $admin->patch('/api/resources/999999999999', ['name' => 'x'])->status);
    }
}
