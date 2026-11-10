<?php

use App\Shared\Http\HealthController;
use CodeIgniter\Router\RouteCollection;

$routes->get('api/health', [HealthController::class, 'show']);
