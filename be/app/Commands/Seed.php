<?php

namespace App\Commands;

use App\Features\Resources\DemoSeed;
use App\Shared\Config\Env;
use CodeIgniter\CLI\BaseCommand;
use CodeIgniter\CLI\CLI;

class Seed extends BaseCommand
{
    protected $group = 'Booking';
    protected $name = 'booking:seed';
    protected $description = 'Add labelled demo accounts and rooms to an empty database.';

    public function run(array $params)
    {
        $added = (new DemoSeed())->run(Env::text('SEED_PASSWORD', 'demo-password'));
        CLI::write($added ? 'Demo data added.' : 'Accounts exist, nothing added.');

        return EXIT_SUCCESS;
    }
}
