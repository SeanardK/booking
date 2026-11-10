<?php

namespace App\Shared\Http;

use RuntimeException;

final class ApiError extends RuntimeException
{
    private function __construct(
        public readonly int $status,
        public readonly string $errorCode,
        string $message,
        public readonly array $fields = [],
    ) {
        parent::__construct($message);
    }

    public static function badRequest(string $message = 'The request could not be read.'): self
    {
        return new self(400, 'ERR_BAD_REQUEST', $message);
    }

    public static function unauthorized(string $message = 'Sign in to continue.'): self
    {
        return new self(401, 'ERR_UNAUTHORIZED', $message);
    }

    public static function forbidden(string $message = 'You are not allowed to do that.'): self
    {
        return new self(403, 'ERR_FORBIDDEN', $message);
    }

    public static function csrf(): self
    {
        return new self(403, 'ERR_CSRF', 'Your session token is out of date. Reload and try again.');
    }

    public static function notFound(): self
    {
        return new self(404, 'ERR_NOT_FOUND', 'Not found.');
    }

    public static function conflict(string $message): self
    {
        return new self(409, 'ERR_CONFLICT', $message);
    }

    public static function tooLarge(): self
    {
        return new self(413, 'ERR_TOO_LARGE', 'The request is too large.');
    }

    public static function invalid(array $fields, string $message = 'Check the highlighted fields.'): self
    {
        return new self(422, 'ERR_VALIDATION', $message, $fields);
    }

    public static function rateLimited(): self
    {
        return new self(429, 'ERR_RATE_LIMITED', 'Too many requests. Try again shortly.');
    }

    public static function internal(): self
    {
        return new self(500, 'ERR_INTERNAL', 'Something went wrong.');
    }

    public static function unavailable(): self
    {
        return new self(503, 'ERR_UNAVAILABLE', 'The service is not ready.');
    }

    public function body(): array
    {
        $body = ['message' => $this->getMessage(), 'code' => $this->errorCode];

        return $this->fields === [] ? $body : $body + ['fields' => $this->fields];
    }
}
