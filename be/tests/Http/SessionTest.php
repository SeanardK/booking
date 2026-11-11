<?php

namespace Tests\Http;

use Tests\Support\Server;

final class SessionTest extends ApiTestCase
{
    private const EMAIL = 'demo-ana@example.test';

    public function testStartsAsNobodyWithATokenAndASafeCookie(): void
    {
        $client = $this->visitor();
        $reply = $client->get('/api/auth/session');
        $cookie = implode(' ', (new \Tests\Support\Client())->get('/api/auth/session')->headers['set-cookie-all']);

        self::assertNull($reply->data()['user']);
        self::assertNotEmpty($reply->data()['csrfToken']);
        self::assertStringContainsString('booking_session=', $cookie);
        self::assertStringContainsStringIgnoringCase('HttpOnly', $cookie);
        self::assertStringContainsStringIgnoringCase('SameSite=Lax', $cookie);
    }

    public function testSignsInWithANewSessionId(): void
    {
        $this->user();
        $client = $this->visitor();
        $before = $client->cookies['booking_session'];

        $reply = $client->post('/api/auth/login', ['email' => strtoupper(self::EMAIL), 'password' => self::PASSWORD]);

        self::assertSame(200, $reply->status, $reply->raw);
        self::assertSame(self::EMAIL, $reply->data()['user']['email']);
        self::assertNotSame($before, $client->cookies['booking_session']);
        $client->cookies['booking_session'] = $before;
        self::assertNull($client->get('/api/auth/session')->data()['user']);
    }

    public function testGivesTheSameAnswerForAWrongPasswordAndAnUnknownEmail(): void
    {
        $this->user();

        $wrong = $this->visitor()->post('/api/auth/login', ['email' => self::EMAIL, 'password' => 'not-it-at-all']);
        $unknown = $this->visitor()->post('/api/auth/login', ['email' => 'no@example.test', 'password' => 'x']);

        self::assertSame(401, $wrong->status);
        self::assertSame($wrong->json, $unknown->json);
    }

    public function testSignsOutAndForgetsTheOldCookie(): void
    {
        $client = $this->user();
        $old = $client->cookies['booking_session'];

        $reply = $client->post('/api/auth/logout');

        self::assertSame(200, $reply->status, $reply->raw);
        self::assertNull($reply->data()['user']);
        $client->cookies['booking_session'] = $old;
        self::assertNull($client->get('/api/auth/session')->data()['user']);
    }

    public function testDropsTheSessionOfADeletedAccount(): void
    {
        $client = $this->user();
        Server::database()->query('DELETE FROM users');

        self::assertNull($client->get('/api/auth/session')->data()['user']);
    }
}
