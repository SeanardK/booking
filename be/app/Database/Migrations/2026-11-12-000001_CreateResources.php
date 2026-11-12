<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreateResources extends Migration
{
    public function up()
    {
        $this->db->query('CREATE TABLE resources (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            description VARCHAR(500) NOT NULL DEFAULT \'\',
            opens_at TIME NOT NULL,
            closes_at TIME NOT NULL,
            active TINYINT(1) NOT NULL DEFAULT 1,
            created_at DATETIME NOT NULL,
            updated_at DATETIME NOT NULL,
            UNIQUE KEY resources_name_unique (name),
            CONSTRAINT resources_hours CHECK (closes_at > opens_at)
        )');
    }

    public function down()
    {
        $this->db->query('DROP TABLE resources');
    }
}
