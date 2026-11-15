<?php

namespace App\Features\Bookings;

use App\Features\Auth\User;
use App\Features\Resources\Resource;
use App\Shared\Http\ApiError;
use App\Shared\Time\Clock;
use CodeIgniter\Database\BaseConnection;
use CodeIgniter\Database\Exceptions\DatabaseException;
use Config\Database;
use DateTimeImmutable;
use Throwable;

final class BookingService
{
    private const TAKEN = 'That time is no longer free.';

    public function create(User $user, int $resourceId, DateTimeImmutable $start, DateTimeImmutable $end): int
    {
        return $this->transaction(function (BaseConnection $database) use ($user, $resourceId, $start, $end): int {
            $row = $database->query('SELECT * FROM resources WHERE id = ? FOR UPDATE', [$resourceId])->getRowArray();
            if ($row === null || ! $row['active']) {
                throw ApiError::invalid(['resourceId' => 'That room cannot be booked.']);
            }
            BookingRules::check($start, $end, Resource::fromRow($row), Clock::now(), Clock::zone());

            $clash = $database->query(
                "SELECT id FROM bookings WHERE resource_id = ? AND status = 'confirmed'
                 AND starts_at < ? AND ends_at > ? LIMIT 1 FOR UPDATE",
                [$resourceId, Clock::stored($end), Clock::stored($start)],
            )->getRowArray();
            if ($clash !== null) {
                throw ApiError::conflict(self::TAKEN);
            }

            $database->table('bookings')->insert([
                'resource_id' => $resourceId,
                'user_id' => $user->id,
                'starts_at' => Clock::stored($start),
                'ends_at' => Clock::stored($end),
                'created_at' => Clock::stored(Clock::now()),
            ]);
            $id = (int) $database->insertID();
            $database->table('booking_slots')->insertBatch(array_map(static fn (DateTimeImmutable $slot) => [
                'resource_id' => $resourceId,
                'slot_start' => Clock::stored($slot),
                'booking_id' => $id,
            ], BookingRules::slots($start, $end)));

            return $id;
        });
    }

    public function cancel(User $user, int $id): void
    {
        $this->transaction(function (BaseConnection $database) use ($user, $id): void {
            $row = $database->query('SELECT * FROM bookings WHERE id = ? FOR UPDATE', [$id])->getRowArray();
            if ($row === null || (! $user->isAdmin() && (int) $row['user_id'] !== $user->id)) {
                throw ApiError::notFound();
            }
            if ($row['status'] !== 'confirmed') {
                throw ApiError::conflict('This booking is already cancelled.');
            }
            if (Clock::fromStored($row['starts_at']) <= Clock::now()) {
                throw ApiError::conflict('A booking that has started cannot be cancelled.');
            }
            $database->table('bookings')->where('id', $id)
                ->update(['status' => 'cancelled', 'cancelled_at' => Clock::stored(Clock::now())]);
            $database->table('booking_slots')->where('booking_id', $id)->delete();
        });
    }

    private function transaction(callable $work): mixed
    {
        $database = Database::connect();
        $database->transException(true)->transBegin();

        try {
            $result = $work($database);
            $database->transCommit();

            return $result;
        } catch (Throwable $error) {
            $database->transRollback();
            if ($error instanceof DatabaseException && in_array($error->getCode(), [1062, 1205, 1213], true)) {
                throw ApiError::conflict(self::TAKEN);
            }

            throw $error;
        }
    }
}
