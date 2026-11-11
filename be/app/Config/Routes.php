<?php

use App\Features\Auth\AuthController;
use App\Shared\Http\HealthController;
use CodeIgniter\Router\RouteCollection;

$routes->get('api/health', [HealthController::class, 'show']);

$routes->get('api/auth/session', [AuthController::class, 'show']);
$routes->post('api/auth/register', [AuthController::class, 'register'], ['filter' => 'throttle:sign-in']);
$routes->post('api/auth/login', [AuthController::class, 'login'], ['filter' => 'throttle:sign-in']);
$routes->post('api/auth/logout', [AuthController::class, 'logout']);
