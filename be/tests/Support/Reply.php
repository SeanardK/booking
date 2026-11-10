<?php

namespace Tests\Support;

final class Reply
{
    public function __construct(
        public readonly int $status,
        public readonly ?array $json,
        public readonly string $raw,
        public readonly array $headers,
    ) {
    }

    public function data(): mixed
    {
        return $this->json['data'] ?? null;
    }

    public function code(): ?string
    {
        return $this->json['code'] ?? null;
    }
}
