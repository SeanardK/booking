<?php

namespace App\Shared\Http;

use CodeIgniter\Debug\ExceptionHandlerInterface;
use CodeIgniter\Exceptions\PageNotFoundException;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use CodeIgniter\Security\Exceptions\SecurityException;
use Throwable;

final class JsonExceptionHandler implements ExceptionHandlerInterface
{
    public function handle(
        Throwable $exception,
        RequestInterface $request,
        ResponseInterface $response,
        int $statusCode,
        int $exitCode,
    ): void {
        $error = match (true) {
            $exception instanceof ApiError => $exception,
            $exception instanceof PageNotFoundException => ApiError::notFound(),
            $exception instanceof SecurityException => ApiError::csrf(),
            default => ApiError::internal(),
        };

        $response->setStatusCode($error->status)
            ->setHeader('X-Content-Type-Options', 'nosniff')
            ->setHeader('Cache-Control', 'no-store')
            ->setJSON($error->body())
            ->send();

        exit($exitCode);
    }
}
