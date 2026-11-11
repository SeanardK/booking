<?php

namespace Tests\Http;

use PHPUnit\Framework\TestCase;
use Tests\Support\Client;
use Tests\Support\Server;

abstract class ApiTestCase extends TestCase
{
    protected const PASSWORD = 'correct-horse-9';

    protected function setUp(): void
    {
        Server::reset();
        exec('rm -rf ' . escapeshellarg(dirname(__DIR__, 2) . '/writable/cache') . '/throttler_*');
    }

    protected function visitor(): Client
    {
        $client = new Client();
        $client->token = $client->get('/api/auth/session')->data()['csrfToken'];

        return $client;
    }

    protected function user(string $name = 'demo-ana', string $role = 'user'): Client
    {
        $client = $this->visitor();
        $reply = $client->post('/api/auth/register', [
            'name' => $name,
            'email' => "{$name}@example.test",
            'password' => self::PASSWORD,
        ]);
        self::assertSame(201, $reply->status, $reply->raw);
        $client->token = $reply->data()['csrfToken'];
        if ($role !== 'user') {
            Server::database()->query("UPDATE users SET role = 'admin' WHERE email = '{$name}@example.test'");
        }

        return $client;
    }

    protected function admin(): Client
    {
        return $this->user('demo-admin', 'admin');
    }
}
