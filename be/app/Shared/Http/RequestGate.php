<?php

namespace App\Shared\Http;

use CodeIgniter\Filters\FilterInterface;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;

final class RequestGate implements FilterInterface
{
    public const MAX_BODY_BYTES = 20 * 1024;

    public function before(RequestInterface $request, $arguments = null)
    {
        $length = (int) $request->getHeaderLine('Content-Length');
        if ($length > self::MAX_BODY_BYTES) {
            throw ApiError::tooLarge();
        }

        return null;
    }

    public function after(RequestInterface $request, ResponseInterface $response, $arguments = null): ResponseInterface
    {
        $response->setHeader('X-Content-Type-Options', 'nosniff');
        $response->setHeader('Referrer-Policy', 'same-origin');
        $response->setHeader('X-Request-Id', bin2hex(random_bytes(16)));

        return $response;
    }
}
