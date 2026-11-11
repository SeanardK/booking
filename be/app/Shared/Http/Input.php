<?php

namespace App\Shared\Http;

final class Input
{
    private array $errors = [];

    private function __construct(private readonly array $values)
    {
    }

    public static function fromJson(string $raw, array $allowed): self
    {
        $decoded = json_decode($raw === '' ? '{}' : $raw, false, 8);
        if (json_last_error() !== JSON_ERROR_NONE) {
            throw ApiError::badRequest('Send valid JSON.');
        }
        if (! is_object($decoded)) {
            throw ApiError::invalid([], 'Send a JSON object.');
        }
        $values = (array) $decoded;
        $unknown = array_diff(array_keys($values), $allowed);
        if ($unknown !== []) {
            throw ApiError::invalid(array_fill_keys($unknown, 'This field is not accepted.'));
        }

        return new self($values);
    }

    public function has(string $name): bool
    {
        return array_key_exists($name, $this->values);
    }

    public function raw(string $name): mixed
    {
        return $this->values[$name] ?? null;
    }

    public function text(string $name, int $min, int $max, string $message, bool $trim = true): string
    {
        $value = $this->values[$name] ?? '';
        if (! is_string($value) || ! mb_check_encoding($value, 'UTF-8') || str_contains($value, "\0")) {
            $this->fail($name, $message);

            return '';
        }
        $value = $trim ? trim($value) : $value;
        $length = mb_strlen($value);
        if ($length < $min || $length > $max) {
            $this->fail($name, $message);
        }

        return $value;
    }

    public function fail(string $name, string $message): void
    {
        $this->errors[$name] ??= $message;
    }

    public function check(): void
    {
        if ($this->errors !== []) {
            throw ApiError::invalid($this->errors);
        }
    }
}
