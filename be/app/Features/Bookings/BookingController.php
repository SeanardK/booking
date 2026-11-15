<?php

namespace App\Features\Bookings;

use App\Features\Auth\CurrentUser;
use App\Shared\Http\ApiController;
use App\Shared\Http\Input;
use CodeIgniter\HTTP\ResponseInterface;

final class BookingController extends ApiController
{
    public function index(): ResponseInterface
    {
        [$bookings, $meta] = (new BookingList())->page(CurrentUser::require(), (array) $this->request->getGet());

        return $this->ok($bookings, 'Bookings found.', 200, $meta);
    }

    public function cancel(string $id): ResponseInterface
    {
        $user = CurrentUser::require();
        (new BookingService())->cancel($user, (int) $id);

        return $this->ok(BookingRepository::view((new BookingRepository())->find((int) $id), $user), 'Booking cancelled.');
    }

    public function create(): ResponseInterface
    {
        $user = CurrentUser::require();
        $input = Input::fromJson((string) $this->request->getBody(), ['resourceId', 'startsAt', 'endsAt']);
        $resourceId = $input->raw('resourceId');
        if (! is_int($resourceId) || $resourceId < 1) {
            $input->fail('resourceId', 'Choose a room.');
        }
        $start = BookingRules::moment($input->raw('startsAt'));
        if ($start === null) {
            $input->fail('startsAt', 'Send a time with its offset.');
        }
        $end = BookingRules::moment($input->raw('endsAt'));
        if ($end === null) {
            $input->fail('endsAt', 'Send a time with its offset.');
        }
        $input->check();

        $id = (new BookingService())->create($user, $resourceId, $start, $end);

        return $this->ok(BookingRepository::view((new BookingRepository())->find($id), $user), 'Room booked.', 201);
    }
}
