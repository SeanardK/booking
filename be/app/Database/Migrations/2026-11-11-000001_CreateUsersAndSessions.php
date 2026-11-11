<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreateUsersAndSessions extends Migration
{
    public function up()
    {
        $this->db->query("CREATE TABLE users (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(190) NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
            created_at DATETIME NOT NULL,
            UNIQUE KEY users_email_unique (email)
        )");
        $this->db->query('CREATE TABLE ci_sessions (
            id VARCHAR(128) NOT NULL PRIMARY KEY,
            ip_address VARCHAR(45) NOT NULL,
            timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            data BLOB NOT NULL,
            KEY ci_sessions_timestamp (timestamp)
        )');
    }

    public function down()
    {
        $this->db->query('DROP TABLE ci_sessions');
        $this->db->query('DROP TABLE users');
    }
}
