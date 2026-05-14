<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class UserSeeder extends Seeder
{
    /**
     * Seed the application's users table.
     */
    public function run(): void
    {
        DB::table('users')->upsert([
            [
                'id' => 1,
                'username' => 'admin',
                'first_name' => 'System',
                'last_name' => 'Administrator',
                'email' => 'admin@yopmail.com',
                'password' => Hash::make('password'),
                'last_login' => null,
                'is_superuser' => true,
                'is_staff' => true,
                'is_active' => true,
                'date_joined' => now(),
                'remember_token' => Str::random(10),
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 2,
                'username' => 'manager',
                'first_name' => 'Team',
                'last_name' => 'Manager',
                'email' => 'manager@yopmail.com',
                'password' => Hash::make('password'),
                'last_login' => null,
                'is_superuser' => false,
                'is_staff' => true,
                'is_active' => true,
                'date_joined' => now(),
                'remember_token' => Str::random(10),
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'id' => 3,
                'username' => 'member',
                'first_name' => 'General',
                'last_name' => 'Member',
                'email' => 'member@yopmail.com',
                'password' => Hash::make('password'),
                'last_login' => null,
                'is_superuser' => false,
                'is_staff' => false,
                'is_active' => true,
                'date_joined' => now(),
                'remember_token' => Str::random(10),
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ], ['id'], [
            'username',
            'first_name',
            'last_name',
            'email',
            'password',
            'last_login',
            'is_superuser',
            'is_staff',
            'is_active',
            'date_joined',
            'remember_token',
            'updated_at',
        ]);
    }
}
