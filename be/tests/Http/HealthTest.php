<?php

namespace Tests\Http;

use PHPUnit\Framework\TestCase;
use Tests\Support\Client;

final class HealthTest extends TestCase
{
    public function testReportsHealthyWithSafeHeaders(): void
    {
        $reply = (new Client())->get('/api/health');

        self::assertSame(200, $reply->status);
        self::assertSame(['message' => 'Service is healthy.', 'data' => ['status' => 'ok']], $reply->json);
        self::assertSame('nosniff', $reply->headers['x-content-type-options']);
        self::assertSame(32, strlen($reply->headers['x-request-id']));
    }

    public function testAnswersUnknownPathsAsJson(): void
    {
        $reply = (new Client())->get('/api/nothing');

        self::assertSame(404, $reply->status);
        self::assertSame('ERR_NOT_FOUND', $reply->code());
    }

    public function testRefusesABodyOverTheLimit(): void
    {
        $reply = (new Client())->send('POST', '/api/health', str_repeat('x', 21 * 1024));

        self::assertContains($reply->status, [404, 413]);
    }
}
