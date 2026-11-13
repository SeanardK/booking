<?php

namespace App\Features\Availability;

use App\Features\Auth\CurrentUser;
use App\Features\Auth\User;
use App\Features\Resources\ResourceRepository;
use App\Shared\Http\ApiController;
use App\Shared\Time\Clock;
use CodeIgniter\HTTP\ResponseInterface;
use Config\Database;

final class AvailabilityController extends ApiController
{
    public function show(string $id): ResponseInterface
    {
        $user = CurrentUser::require();
        $resource = (new ResourceRepository())->require((int) $id, $user->isAdmin());
        $range = DateRange::parse($this->request->getGet('from'), $this->request->getGet('to'), Clock::zone());

        $rows = Database::connect()->table('bookings')
            ->select('bookings.id, bookings.user_id, bookings.starts_at, bookings.ends_at, users.name')
            ->join('users', 'users.id = bookings.user_id')
            ->where('bookings.resource_id', $resource->id)
            ->where('bookings.status', 'confirmed')
            ->where('bookings.starts_at <', Clock::stored($range->end))
            ->where('bookings.ends_at >', Clock::stored($range->start))
            ->orderBy('bookings.starts_at')
            ->get()->getResultArray();

        return $this->ok([
            'resource' => $resource->view(),
            'timezone' => Clock::zone()->getName(),
            'windows' => array_map(fn (array $row) => $this->window($row, $user), $rows),
        ], 'Availability found.');
    }

    private function window(array $row, User $viewer): array
    {
        $mine = (int) $row['user_id'] === $viewer->id;
        $window = ['startsAt' => Clock::iso($row['starts_at']), 'endsAt' => Clock::iso($row['ends_at']), 'mine' => $mine];
        if ($mine || $viewer->isAdmin()) {
            $window['bookingId'] = (int) $row['id'];
        }
        if ($viewer->isAdmin()) {
            $window['bookedBy'] = $row['name'];
        }

        return $window;
    }
}
