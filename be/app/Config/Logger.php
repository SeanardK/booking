<?php

namespace Config;

use CodeIgniter\Config\BaseConfig;
use CodeIgniter\Log\Handlers\ErrorlogHandler;
use CodeIgniter\Log\Handlers\HandlerInterface;

class Logger extends BaseConfig
{
    public $threshold = 5;

    public string $dateFormat = 'Y-m-d H:i:s';

    public array $handlers = [
        ErrorlogHandler::class => [
            'handles' => ['critical', 'alert', 'emergency', 'error', 'warning'],
            'messageType' => 0,
        ],
    ];
}
