<?php

namespace App\Features\Bookings;

use App\Features\Auth\User;
use App\Shared\Time\Clock;
use CodeIgniter\Database\BaseBuilder;
use Config\Database;

final class BookingRepository
{
    public function query(): BaseBuilder
    {
        return Database::connect()->table('bookings')
            ->select('bookings.*, resources.name AS resource_name, users.name AS user_name')
            ->join('resources', 'resources.id = bookings.resource_id')
            ->join('users', 'users.id = bookings.user_id');
    }

    public function find(int $id): ?array
    {
        return $this->query()->where('bookings.id', $id)->get()->getRowArray();
    }

    public static function view(array $row, User $viewer): array
    {
        $view = [
            'id' => (int) $row['id'],
            'resourceId' => (int) $row['resource_id'],
            'resourceName' => $row['resource_name'],
            'startsAt' => Clock::iso($row['starts_at']),
            'endsAt' => Clock::iso($row['ends_at']),
            'status' => $row['status'],
            'createdAt' => Clock::iso($row['created_at']),
        ];
        if ($viewer->isAdmin()) {
            $view['user'] = ['id' => (int) $row['user_id'], 'name' => $row['user_name']];
        }

        return $view;
    }
}
