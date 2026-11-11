<?php

namespace Tests\Http;

use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Support\Server;

final class RegisterTest extends ApiTestCase
{
    private const VALID = ['name' => 'Demo Ana', 'email' => 'demo-ana@example.test', 'password' => self::PASSWORD];

    public function testCreatesAnOrdinaryUserAndSignsThemIn(): void
    {
        $client = $this->visitor();

        $reply = $client->post('/api/auth/register', ['email' => ' Demo-Ana@Example.test '] + self::VALID);

        self::assertSame(201, $reply->status, $reply->raw);
        self::assertSame('demo-ana@example.test', $reply->data()['user']['email']);
        self::assertSame('user', $reply->data()['user']['role']);
        self::assertSame($reply->data()['user'], $client->get('/api/auth/session')->data()['user']);
        $hash = Server::database()->query('SELECT password_hash FROM users')->fetch_row()[0];
        self::assertTrue(password_verify(self::PASSWORD, $hash));
        self::assertStringNotContainsString($hash, $reply->raw);
    }

    public static function badInput(): array
    {
        return [
            'no name' => [['name' => ' '], 'name'],
            'bad email' => [['email' => 'nobody'], 'email'],
            'short password' => [['password' => 'short'], 'password'],
            'long password' => [['password' => str_repeat('é', 40)], 'password'],
            'wrong type' => [['name' => ['x']], 'name'],
            'chosen role' => [['role' => 'admin'], 'role'],
        ];
    }

    #[DataProvider('badInput')]
    public function testValidatesInput(array $change, string $field): void
    {
        $reply = $this->visitor()->post('/api/auth/register', $change + self::VALID);

        self::assertSame(422, $reply->status, $reply->raw);
        self::assertArrayHasKey($field, $reply->json['fields']);
        self::assertSame(0, (int) Server::database()->query('SELECT COUNT(*) FROM users')->fetch_row()[0]);
    }

    public function testRefusesATakenEmail(): void
    {
        $this->user();

        $reply = $this->visitor()->post('/api/auth/register', self::VALID);

        self::assertSame(422, $reply->status);
        self::assertArrayHasKey('email', $reply->json['fields']);
    }

    public function testRefusesAWriteWithoutTheSessionToken(): void
    {
        $client = $this->visitor();
        $client->token = null;

        $missing = $client->post('/api/auth/register', self::VALID);
        $client->token = str_repeat('a', 64);
        $forged = $client->post('/api/auth/register', self::VALID);

        self::assertSame([403, 'ERR_CSRF'], [$missing->status, $missing->code()]);
        self::assertSame([403, 'ERR_CSRF'], [$forged->status, $forged->code()]);
        self::assertSame(0, (int) Server::database()->query('SELECT COUNT(*) FROM users')->fetch_row()[0]);
    }

    public function testRejectsBrokenJson(): void
    {
        self::assertSame(400, $this->visitor()->send('POST', '/api/auth/register', '{broken')->status);
        self::assertSame(422, $this->visitor()->send('POST', '/api/auth/register', '["a"]')->status);
    }
}
