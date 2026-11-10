<?php

namespace Config;

use App\Shared\Config\Env;

use CodeIgniter\Config\BaseConfig;

class App extends BaseConfig
{
    public string $baseURL = 'http://localhost:8080/';

    public array $allowedHostnames = [];

    public string $indexPage = '';

    public string $uriProtocol = 'REQUEST_URI';

    public string $permittedURIChars = 'a-z 0-9~%.:_\-';

    public string $defaultLocale = 'en';

    public bool $negotiateLocale = false;

    public array $supportedLocales = ['en'];

    public string $appTimezone = 'UTC';

    public string $charset = 'UTF-8';

    public bool $forceGlobalSecureRequests = false;

    public array $proxyIPs = [];

    public bool $CSPEnabled = false;

    public function __construct()
    {
        parent::__construct();

        $this->baseURL = rtrim(Env::text('APP_URL', 'http://localhost:4600'), '/') . '/';
        $proxy = Env::text('TRUSTED_PROXY', '');
        $this->proxyIPs = $proxy === '' ? [] : [$proxy => 'X-Forwarded-For'];
    }
}
