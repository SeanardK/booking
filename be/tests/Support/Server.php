<?php

namespace Tests\Support;

use mysqli;
use RuntimeException;

final class Server
{
    public const URL = 'http://127.0.0.1:8089';

    public static function boot(string $root): void
    {
        $env = getenv() + [
            'CI_ENVIRONMENT' => 'production',
            'APP_URL' => self::URL,
            'APP_TIMEZONE' => 'Asia/Jakarta',
            'COOKIE_SECURE' => 'false',
            'RATE_LIMIT_SCALE' => '100',
            'PHP_CLI_SERVER_WORKERS' => '8',
        ];
        foreach ($env as $name => $value) {
            putenv("{$name}={$value}");
        }

        self::wipe();
        exec('php ' . escapeshellarg("{$root}/spark") . ' migrate --all 2>&1', $output, $code);
        if ($code !== 0 || str_contains(implode("\n", $output), 'Exception')) {
            throw new RuntimeException("Migration failed:\n" . implode("\n", $output));
        }

        $command = [
            'php', '-S', '127.0.0.1:8089', '-t', "{$root}/public",
            "{$root}/vendor/codeigniter4/framework/system/rewrite.php",
        ];
        $log = "{$root}/writable/test-server.log";
        file_put_contents($log, '');
        $process = proc_open($command, [1 => ['file', $log, 'a'], 2 => ['file', $log, 'a']], $pipes, $root, $env);
        register_shutdown_function(static function () use ($process): void {
            proc_terminate($process);
        });

        for ($attempt = 0; $attempt < 100; $attempt++) {
            if (@fsockopen('127.0.0.1', 8089) !== false) {
                return;
            }
            usleep(100_000);
        }

        throw new RuntimeException('Test server did not start.');
    }

    public static function database(): mysqli
    {
        return new mysqli(getenv('DB_HOST'), getenv('DB_USER'), getenv('DB_PASSWORD'), getenv('DB_NAME'));
    }

    public static function reset(): void
    {
        $database = self::database();
        $database->query('SET FOREIGN_KEY_CHECKS = 0');
        foreach (self::tables($database) as $table) {
            if ($table !== 'migrations') {
                $database->query("TRUNCATE TABLE `{$table}`");
            }
        }
        $database->query('SET FOREIGN_KEY_CHECKS = 1');
    }

    private static function wipe(): void
    {
        $database = self::database();
        $database->query('SET FOREIGN_KEY_CHECKS = 0');
        foreach (self::tables($database) as $table) {
            $database->query("DROP TABLE `{$table}`");
        }
    }

    private static function tables(mysqli $database): array
    {
        return array_column($database->query('SHOW TABLES')->fetch_all(), 0);
    }
}
