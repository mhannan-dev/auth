<?php

namespace Database\Seeders;

use App\Support\Acl\PermissionSyncService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class AccessControlSeeder extends Seeder
{
    /**
     * Seed the imported auth and ACL tables.
     */
    public function run(): void
    {
        DB::table('groups')->upsert([
            ['name' => 'Administrators'],
            ['name' => 'Managers'],
            ['name' => 'Members'],
        ], ['name'], ['name']);

        DB::table('user_groups')->upsert([
            ['user_id' => 1, 'group_id' => DB::table('groups')->where('name', 'Administrators')->value('id')],
            ['user_id' => 2, 'group_id' => DB::table('groups')->where('name', 'Managers')->value('id')],
            ['user_id' => 3, 'group_id' => DB::table('groups')->where('name', 'Members')->value('id')],
        ], ['user_id', 'group_id'], ['user_id', 'group_id']);
        app(PermissionSyncService::class)->sync();
    }
}
