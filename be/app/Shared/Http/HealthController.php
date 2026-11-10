<?php

namespace App\Shared\Http;

use CodeIgniter\HTTP\ResponseInterface;
use Config\Database;
use Throwable;

final class HealthController extends ApiController
{
    public function show(): ResponseInterface
    {
        try {
            Database::connect()->query('SELECT 1');
        } catch (Throwable $error) {
            log_message('warning', 'database unreachable: ' . $error::class);

            throw ApiError::unavailable();
        }

        return $this->ok(['status' => 'ok'], 'Service is healthy.');
    }
}
