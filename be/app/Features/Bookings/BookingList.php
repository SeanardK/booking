<?php

namespace App\Features\Bookings;

use App\Features\Auth\User;
use App\Shared\Http\ApiError;
use App\Shared\Time\Clock;

final class BookingList
{
    public const DEFAULT_LIMIT = 20;
    public const MAX_LIMIT = 100;

    public function page(User $viewer, array $query): array
    {
        $scope = $query['scope'] ?? 'upcoming';
        if (! in_array($scope, ['upcoming', 'past'], true)) {
            throw ApiError::invalid(['scope' => 'Use upcoming or past.']);
        }
        $everyone = ($query['all'] ?? '') === '1';
        if ($everyone && ! $viewer->isAdmin()) {
            throw ApiError::forbidden();
        }
        $page = $this->whole($query, 'page', 1, 100_000);
        $limit = min($this->whole($query, 'limit', self::DEFAULT_LIMIT, 100_000), self::MAX_LIMIT);

        $builder = (new BookingRepository())->query();
        if (! $everyone) {
            $builder->where('bookings.user_id', $viewer->id);
        }
        $now = Clock::stored(Clock::now());
        if ($scope === 'upcoming') {
            $builder->where('bookings.status', 'confirmed')->where('bookings.ends_at >', $now);
        } else {
            $builder->groupStart()->where('bookings.status', 'cancelled')->orWhere('bookings.ends_at <=', $now)->groupEnd();
        }
        $total = $builder->countAllResults(false);
        $direction = $scope === 'upcoming' ? 'asc' : 'desc';
        $rows = $builder->orderBy('bookings.starts_at', $direction)->orderBy('bookings.id', $direction)
            ->get($limit, ($page - 1) * $limit)->getResultArray();

        return [
            array_map(static fn (array $row) => BookingRepository::view($row, $viewer), $rows),
            ['page' => $page, 'limit' => $limit, 'total' => $total],
        ];
    }

    private function whole(array $query, string $name, int $fallback, int $max): int
    {
        $value = $query[$name] ?? (string) $fallback;
        if (! is_string($value) || ! ctype_digit($value) || (int) $value < 1 || (int) $value > $max) {
            throw ApiError::invalid([$name => 'Use a whole number from 1.']);
        }

        return (int) $value;
    }
}
