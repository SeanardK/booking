<?php

namespace App\Shared\Http;

use CodeIgniter\Controller;
use CodeIgniter\HTTP\ResponseInterface;

abstract class ApiController extends Controller
{
    protected function ok(mixed $data, string $message, int $status = 200, ?array $meta = null): ResponseInterface
    {
        $body = ['message' => $message, 'data' => $data];
        if ($meta !== null) {
            $body['meta'] = $meta;
        }

        return $this->response->setStatusCode($status)->setHeader('Cache-Control', 'no-store')->setJSON($body);
    }
}
