<?php

namespace Tests\Support;

use CurlHandle;
use RuntimeException;

final class Client
{
    public array $cookies = [];

    public ?string $token = null;

    public function get(string $path): Reply
    {
        return $this->send('GET', $path);
    }

    public function post(string $path, ?array $body = null): Reply
    {
        return $this->send('POST', $path, $body ?? []);
    }

    public function patch(string $path, array $body): Reply
    {
        return $this->send('PATCH', $path, $body);
    }

    public function delete(string $path): Reply
    {
        return $this->send('DELETE', $path);
    }

    public function send(string $method, string $path, array|string|null $body = null): Reply
    {
        [$handle, $headers] = $this->prepare($method, $path, $body);
        $content = curl_exec($handle);
        if ($content === false) {
            throw new RuntimeException(curl_error($handle));
        }

        return $this->read($handle, $content, $headers);
    }

    public function prepare(string $method, string $path, array|string|null $body = null): array
    {
        $headers = new HeaderLines();
        $handle = curl_init(Server::URL . $path);
        $send = ['Accept: application/json'];
        if ($body !== null) {
            $send[] = 'Content-Type: application/json';
            curl_setopt($handle, CURLOPT_POSTFIELDS, is_string($body) ? $body : json_encode((object) $body));
        }
        if ($this->token !== null) {
            $send[] = "X-CSRF-TOKEN: {$this->token}";
        }
        if ($this->cookies !== []) {
            $send[] = 'Cookie: ' . http_build_query($this->cookies, '', '; ');
        }
        curl_setopt_array($handle, [
            CURLOPT_CUSTOMREQUEST => $method,
            CURLOPT_HTTPHEADER => $send,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 20,
            CURLOPT_HEADERFUNCTION => static function (CurlHandle $handle, string $line) use ($headers): int {
                $headers->lines[] = trim($line);

                return strlen($line);
            },
        ]);

        return [$handle, $headers];
    }

    public function read(CurlHandle $handle, string $content, HeaderLines $headers): Reply
    {
        $found = [];
        foreach ($headers->lines as $line) {
            [$name, $value] = array_pad(explode(':', $line, 2), 2, '');
            $name = strtolower($name);
            $found[$name] = trim($value);
            if ($name === 'set-cookie') {
                $found['set-cookie-all'][] = trim($value);
                [$key, $cookie] = explode('=', explode(';', trim($value))[0], 2);
                $this->cookies[$key] = urldecode($cookie);
            }
        }

        return new Reply(curl_getinfo($handle, CURLINFO_RESPONSE_CODE), json_decode($content, true), $content, $found);
    }
}
