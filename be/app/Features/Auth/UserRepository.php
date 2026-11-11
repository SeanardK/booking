<?php

namespace App\Features\Auth;

use CodeIgniter\Database\Exceptions\DatabaseException;
use Config\Database;

final class UserRepository
{
    public function find(int $id): ?User
    {
        $row = Database::connect()->table('users')->where('id', $id)->get()->getRowArray();

        return $row === null ? null : $this->user($row);
    }

    public function findCredentials(string $email): ?array
    {
        $row = Database::connect()->table('users')->where('email', $email)->get()->getRowArray();

        return $row === null ? null : [$this->user($row), (string) $row['password_hash']];
    }

    public function create(string $name, string $email, string $password, string $role = 'user'): ?User
    {
        $database = Database::connect();

        try {
            $database->table('users')->insert([
                'name' => $name,
                'email' => $email,
                'password_hash' => password_hash($password, PASSWORD_DEFAULT),
                'role' => $role,
                'created_at' => gmdate('Y-m-d H:i:s'),
            ]);
        } catch (DatabaseException $error) {
            if ($error->getCode() === 1062) {
                return null;
            }

            throw $error;
        }

        return $this->find((int) $database->insertID());
    }

    private function user(array $row): User
    {
        return new User((int) $row['id'], $row['name'], $row['email'], $row['role']);
    }
}
