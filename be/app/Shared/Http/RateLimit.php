<?php

namespace App\Shared\Http;

use App\Shared\Config\Env;
use CodeIgniter\Filters\FilterInterface;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;

final class RateLimit implements FilterInterface
{
    private const LIMITS = ['sign-in' => 10, 'write' => 60];

    public function before(RequestInterface $request, $arguments = null)
    {
        $bucket = $arguments[0] ?? 'write';
        if (in_array(strtoupper($request->getMethod()), ['GET', 'HEAD', 'OPTIONS'], true)) {
            return null;
        }
        $limit = self::LIMITS[$bucket] * Env::whole('RATE_LIMIT_SCALE', 1);
        $owner = session('user_id') ?? $request->getIPAddress();
        if (! service('throttler')->check(sha1("{$bucket}|{$owner}"), $limit, MINUTE)) {
            throw ApiError::rateLimited();
        }

        return null;
    }

    public function after(RequestInterface $request, ResponseInterface $response, $arguments = null)
    {
        return null;
    }
}
