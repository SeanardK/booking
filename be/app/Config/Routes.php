<?php

use App\Features\Auth\AuthController;
use App\Features\Availability\AvailabilityController;
use App\Features\Bookings\BookingController;
use App\Features\Resources\ResourceController;
use App\Shared\Http\HealthController;
use CodeIgniter\Router\RouteCollection;

$routes->get('api/health', [HealthController::class, 'show']);

$routes->get('api/auth/session', [AuthController::class, 'show']);
$routes->post('api/auth/register', [AuthController::class, 'register'], ['filter' => 'throttle:sign-in']);
$routes->post('api/auth/login', [AuthController::class, 'login'], ['filter' => 'throttle:sign-in']);
$routes->post('api/auth/logout', [AuthController::class, 'logout']);

$routes->get('api/resources', [ResourceController::class, 'index']);
$routes->post('api/resources', [ResourceController::class, 'create'], ['filter' => 'auth:admin']);
$routes->patch('api/resources/(:num)', [ResourceController::class, 'update/$1'], ['filter' => 'auth:admin']);
$routes->delete('api/resources/(:num)', [ResourceController::class, 'delete/$1'], ['filter' => 'auth:admin']);

$routes->get('api/resources/(:num)/availability', [AvailabilityController::class, 'show/$1']);

$routes->post('api/bookings', [BookingController::class, 'create']);
$routes->get('api/bookings', [BookingController::class, 'index']);
$routes->post('api/bookings/(:num)/cancel', [BookingController::class, 'cancel/$1']);
