<?php

namespace Tests\Unit;

use App\Shared\Config\Env;
use PHPUnit\Framework\TestCase;
use RuntimeException;

final class EnvTest extends TestCase
{
    protected function tearDown(): void
    {
        putenv('BOOKING_SAMPLE');
    }

    public function testFallsBackWhenUnsetOrEmpty(): void
    {
        self::assertSame('fallback', Env::text('BOOKING_SAMPLE', 'fallback'));
        putenv('BOOKING_SAMPLE=');
        self::assertSame(7, Env::whole('BOOKING_SAMPLE', 7));
        self::assertTrue(Env::flag('BOOKING_SAMPLE', true));
    }

    public function testNamesWhatIsMissingOrWrong(): void
    {
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('BOOKING_SAMPLE');

        Env::required('BOOKING_SAMPLE');
    }

    public function testRejectsAWordWhereANumberBelongs(): void
    {
        putenv('BOOKING_SAMPLE=many');
        $this->expectException(RuntimeException::class);

        Env::whole('BOOKING_SAMPLE', 1);
    }
}
