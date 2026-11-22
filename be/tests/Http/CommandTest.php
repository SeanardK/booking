<?php

namespace Tests\Http;

use Tests\Support\Server;

final class CommandTest extends ApiTestCase
{
    private function spark(string $command): array
    {
        exec('php ' . escapeshellarg(dirname(__DIR__, 2) . '/spark') . " {$command} 2>&1", $output, $code);

        return [$code, implode("\n", $output)];
    }

    private function value(string $sql): int
    {
        return (int) Server::database()->query($sql)->fetch_row()[0];
    }

    protected function tearDown(): void
    {
        putenv('SEED_PASSWORD');
        parent::tearDown();
    }

    public function testRefusesToSeedWithoutAnExplicitPassword(): void
    {
        putenv('SEED_PASSWORD');

        [$code] = $this->spark('booking:seed');

        self::assertNotSame(0, $code);
        self::assertSame(0, $this->value('SELECT COUNT(*) FROM users'));
        self::assertSame(0, $this->value('SELECT COUNT(*) FROM resources'));
    }

    public function testSeedsDemoDataOnlyIntoAnEmptyDatabase(): void
    {
        putenv('SEED_PASSWORD=demo-password');
        [$first] = $this->spark('booking:seed');
        [, $again] = $this->spark('booking:seed');

        self::assertSame(0, $first);
        self::assertStringContainsString('nothing added', $again);
        self::assertSame(2, $this->value('SELECT COUNT(*) FROM users'));
        self::assertSame(3, $this->value("SELECT COUNT(*) FROM resources WHERE name LIKE 'Demo: %'"));
        $reply = $this->visitor()->post('/api/auth/login', ['email' => 'demo-admin@example.test', 'password' => 'demo-password']);
        self::assertSame('admin', $reply->data()['user']['role']);
    }

    public function testPromotesAnExistingAccountOnly(): void
    {
        $this->user();

        [$unknown] = $this->spark('booking:admin nobody@example.test');
        [$known] = $this->spark('booking:admin demo-ana@example.test');

        self::assertNotSame(0, $unknown);
        self::assertSame(0, $known);
        self::assertSame(1, $this->value("SELECT COUNT(*) FROM users WHERE role = 'admin'"));
    }
}
