<?php

namespace App\Features\Resources;

final class Resource
{
    public function __construct(
        public readonly int $id,
        public readonly string $name,
        public readonly string $description,
        public readonly string $opensAt,
        public readonly string $closesAt,
        public readonly bool $active,
    ) {
    }

    public static function fromRow(array $row): self
    {
        return new self(
            (int) $row['id'],
            $row['name'],
            $row['description'],
            substr($row['opens_at'], 0, 5),
            substr($row['closes_at'], 0, 5),
            (bool) $row['active'],
        );
    }

    public function view(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'opensAt' => $this->opensAt,
            'closesAt' => $this->closesAt,
            'active' => $this->active,
        ];
    }
}
