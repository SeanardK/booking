<?php

namespace App\Features\Auth;

use App\Shared\Http\ApiController;
use App\Shared\Http\ApiError;
use App\Shared\Http\Input;
use CodeIgniter\HTTP\ResponseInterface;

final class AuthController extends ApiController
{
    private const PASSWORD_RULE = 'Use 8 to 72 characters.';

    private const UNUSED_HASH = '$2y$12$usesomesillystringforsalt$';

    public function show(): ResponseInterface
    {
        return $this->state(CurrentUser::find(), 'Session found.');
    }

    public function register(): ResponseInterface
    {
        $input = Input::fromJson((string) $this->request->getBody(), ['name', 'email', 'password']);
        $name = $input->text('name', 1, 100, 'Use 1 to 100 characters.');
        $email = $this->email($input);
        $password = $input->text('password', 8, 72, self::PASSWORD_RULE, false);
        if (strlen($password) > 72) {
            $input->fail('password', self::PASSWORD_RULE);
        }
        $input->check();

        $user = (new UserRepository())->create($name, $email, $password)
            ?? throw ApiError::invalid(['email' => 'That email is already registered.']);

        return $this->signIn($user, 'Account created.', 201);
    }

    public function login(): ResponseInterface
    {
        $input = Input::fromJson((string) $this->request->getBody(), ['email', 'password']);
        $email = $this->email($input);
        $password = $input->text('password', 1, 200, 'Enter your password.', false);
        $input->check();

        $found = (new UserRepository())->findCredentials($email);
        $matches = password_verify($password, $found[1] ?? self::UNUSED_HASH);
        if ($found === null || ! $matches) {
            throw ApiError::unauthorized('Email or password is incorrect.');
        }

        return $this->signIn($found[0], 'Signed in.');
    }

    public function logout(): ResponseInterface
    {
        session()->remove('user_id');
        session()->regenerate(true);

        return $this->state(null, 'Signed out.');
    }

    private function email(Input $input): string
    {
        $email = mb_strtolower($input->text('email', 3, 190, 'Enter a valid email address.'));
        if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            $input->fail('email', 'Enter a valid email address.');
        }

        return $email;
    }

    private function signIn(User $user, string $message, int $status = 200): ResponseInterface
    {
        session()->regenerate(true);
        session()->set('user_id', $user->id);

        return $this->state($user, $message, $status);
    }

    private function state(?User $user, string $message, int $status = 200): ResponseInterface
    {
        return $this->ok(['user' => $user?->view(), 'csrfToken' => csrf_hash()], $message, $status);
    }
}
