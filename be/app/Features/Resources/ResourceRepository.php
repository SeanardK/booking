<?php

namespace App\Features\Resources;

use App\Shared\Http\ApiError;
use CodeIgniter\Database\Exceptions\DatabaseException;
use Config\Database;

final class ResourceRepository
{
    public function all(bool $includeInactive): array
    {
        $query = Database::connect()->table('resources')->orderBy('name')->orderBy('id');
        if (! $includeInactive) {
            $query->where('active', 1);
        }

        return array_map(Resource::fromRow(...), $query->get()->getResultArray());
    }

    public function require(int $id, bool $includeInactive): Resource
    {
        $row = Database::connect()->table('resources')->where('id', $id)->get()->getRowArray();
        if ($row === null || (! $includeInactive && ! $row['active'])) {
            throw ApiError::notFound();
        }

        return Resource::fromRow($row);
    }

    public function create(array $values): int
    {
        $database = Database::connect();
        $now = gmdate('Y-m-d H:i:s');
        $this->save(fn () => $database->table('resources')->insert($values + ['created_at' => $now, 'updated_at' => $now]));

        return (int) $database->insertID();
    }

    public function update(int $id, array $values): void
    {
        $this->save(fn () => Database::connect()->table('resources')->where('id', $id)
            ->update($values + ['updated_at' => gmdate('Y-m-d H:i:s')]));
    }

    public function delete(int $id): void
    {
        $database = Database::connect();
        if ($database->table('bookings')->where('resource_id', $id)->countAllResults() > 0) {
            throw ApiError::conflict('This room has bookings. Deactivate it instead.');
        }
        $database->table('resources')->where('id', $id)->delete();
    }

    private function save(callable $work): void
    {
        try {
            $work();
        } catch (DatabaseException $error) {
            if ($error->getCode() === 1062) {
                throw ApiError::invalid(['name' => 'That name is already used.']);
            }

            throw $error;
        }
    }
}
