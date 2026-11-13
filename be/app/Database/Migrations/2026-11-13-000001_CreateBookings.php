<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreateBookings extends Migration
{
    public function up()
    {
        $this->db->query("CREATE TABLE bookings (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            resource_id INT UNSIGNED NOT NULL,
            user_id INT UNSIGNED NOT NULL,
            starts_at DATETIME NOT NULL,
            ends_at DATETIME NOT NULL,
            status ENUM('confirmed', 'cancelled') NOT NULL DEFAULT 'confirmed',
            created_at DATETIME NOT NULL,
            cancelled_at DATETIME NULL,
            KEY bookings_resource_start (resource_id, starts_at),
            KEY bookings_user_start (user_id, starts_at),
            CONSTRAINT bookings_resource FOREIGN KEY (resource_id) REFERENCES resources (id),
            CONSTRAINT bookings_user FOREIGN KEY (user_id) REFERENCES users (id),
            CONSTRAINT bookings_window CHECK (ends_at > starts_at)
        )");
        $this->db->query('CREATE TABLE booking_slots (
            resource_id INT UNSIGNED NOT NULL,
            slot_start DATETIME NOT NULL,
            booking_id INT UNSIGNED NOT NULL,
            PRIMARY KEY (resource_id, slot_start),
            KEY booking_slots_booking (booking_id),
            CONSTRAINT booking_slots_booking FOREIGN KEY (booking_id) REFERENCES bookings (id) ON DELETE CASCADE
        )');
    }

    public function down()
    {
        $this->db->query('DROP TABLE booking_slots');
        $this->db->query('DROP TABLE bookings');
    }
}
