<?php

defined('APPPATH') || define('APPPATH', dirname(__DIR__) . '/app/');
defined('WRITEPATH') || define('WRITEPATH', dirname(__DIR__) . '/writable/');
defined('ROOTPATH') || define('ROOTPATH', dirname(__DIR__) . '/');
defined('ENVIRONMENT') || define('ENVIRONMENT', 'production');
require_once APPPATH . 'Config/Constants.php';
require_once dirname(__DIR__) . '/vendor/codeigniter4/framework/system/Common.php';
