<?php

namespace App\Features\Resources;

use App\Features\Auth\UserRepository;
use Config\Database;

final class DemoSeed
{
    private const ROOMS = [
        ['Demo: meeting room A', 'Sample room with six seats.', '08:00', '18:00'],
        ['Demo: meeting room B', 'Sample room with ten seats and a screen.', '09:00', '21:00'],
        ['Demo: phone booth', 'Sample booth for one person.', '07:00', '19:00'],
    ];

    public function run(string $password): bool
    {
        if (Database::connect()->table('users')->countAllResults() > 0) {
            return false;
        }
        $users = new UserRepository();
        $users->create('Demo Admin', 'demo-admin@example.test', $password, 'admin');
        $users->create('Demo Ana', 'demo-ana@example.test', $password);

        $rooms = new ResourceRepository();
        foreach (self::ROOMS as [$name, $description, $opens, $closes]) {
            $rooms->create([
                'name' => $name,
                'description' => $description,
                'opens_at' => $opens,
                'closes_at' => $closes,
            ]);
        }

        return true;
    }
}
