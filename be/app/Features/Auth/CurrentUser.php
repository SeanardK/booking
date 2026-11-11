<?php

namespace App\Features\Auth;

use App\Shared\Http\ApiError;

final class CurrentUser
{
    public static function find(): ?User
    {
        $id = session('user_id');

        return is_int($id) ? (new UserRepository())->find($id) : null;
    }

    public static function require(): User
    {
        return self::find() ?? throw ApiError::unauthorized();
    }

    public static function requireAdmin(): User
    {
        $user = self::require();

        return $user->isAdmin() ? $user : throw ApiError::forbidden();
    }
}
