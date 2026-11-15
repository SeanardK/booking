<?php

namespace App\Commands;

use CodeIgniter\CLI\BaseCommand;
use CodeIgniter\CLI\CLI;
use Config\Database;

class Admin extends BaseCommand
{
    protected $group = 'Booking';
    protected $name = 'booking:admin';
    protected $description = 'Give an existing account the admin role.';
    protected $usage = 'booking:admin <email>';

    public function run(array $params)
    {
        $email = mb_strtolower(trim($params[0] ?? ''));
        $database = Database::connect();
        if ($email === '' || $database->table('users')->where('email', $email)->countAllResults() === 0) {
            CLI::error('No account with that email. Register it first.');

            return EXIT_ERROR;
        }
        $database->table('users')->where('email', $email)->update(['role' => 'admin']);
        CLI::write('That account is now an admin.');

        return EXIT_SUCCESS;
    }
}
