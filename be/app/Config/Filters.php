<?php

namespace Config;

use App\Features\Auth\AuthFilter;
use App\Shared\Http\RateLimit;

use App\Shared\Http\RequestGate;

use CodeIgniter\Config\Filters as BaseFilters;
use CodeIgniter\Filters\Cors;
use CodeIgniter\Filters\CSRF;
use CodeIgniter\Filters\DebugToolbar;
use CodeIgniter\Filters\ForceHTTPS;
use CodeIgniter\Filters\Honeypot;
use CodeIgniter\Filters\InvalidChars;
use CodeIgniter\Filters\PageCache;
use CodeIgniter\Filters\PerformanceMetrics;
use CodeIgniter\Filters\SecureHeaders;

class Filters extends BaseFilters
{
    public array $aliases = [
        'csrf'          => CSRF::class,
        'toolbar'       => DebugToolbar::class,
        'honeypot'      => Honeypot::class,
        'invalidchars'  => InvalidChars::class,
        'secureheaders' => SecureHeaders::class,
        'cors'          => Cors::class,
        'forcehttps'    => ForceHTTPS::class,
        'pagecache'     => PageCache::class,
        'performance'   => PerformanceMetrics::class,
        'gate'          => RequestGate::class,
        'auth'          => AuthFilter::class,
        'throttle'      => RateLimit::class,
    ];

    public array $required = [
        'before' => [],
        'after' => [],
    ];

    public array $globals = [
        'before' => [
            'gate',
            'csrf',
            'auth' => ['except' => ['api/health', 'api/auth/*']],
            'throttle' => ['except' => ['api/auth/*']],
        ],
        'after' => [
            'gate',
        ],
    ];

    public array $methods = [];

    public array $filters = [];
}
