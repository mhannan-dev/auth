<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('users', 'avatar_path')) {
            Schema::table('users', function (Blueprint $table) {
                $table->string('avatar_path')->nullable()->after('email');
            });
        }

        if (Schema::hasColumn('users', 'avatar')) {
            $users = DB::table('users')
                ->select(['id', 'avatar', 'avatar_path'])
                ->get();

            foreach ($users as $user) {
                $legacyAvatar = is_string($user->avatar) ? trim($user->avatar) : '';
                $currentAvatarPath = is_string($user->avatar_path) ? trim($user->avatar_path) : '';

                if ($currentAvatarPath !== '' || $legacyAvatar === '' || $legacyAvatar === 'avatar.png') {
                    continue;
                }

                $normalizedAvatar = str_starts_with($legacyAvatar, 'http://')
                    || str_starts_with($legacyAvatar, 'https://')
                    ? $legacyAvatar
                    : asset('storage/'.ltrim($legacyAvatar, '/'));

                DB::table('users')
                    ->where('id', $user->id)
                    ->update(['avatar_path' => $normalizedAvatar]);
            }

            Schema::table('users', function (Blueprint $table) {
                $table->dropColumn('avatar');
            });
        }
    }

    public function down(): void
    {
        if (! Schema::hasColumn('users', 'avatar')) {
            Schema::table('users', function (Blueprint $table) {
                $table->string('avatar')->nullable()->default('avatar.png');
            });
        }

        if (Schema::hasColumn('users', 'avatar_path')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropColumn('avatar_path');
            });
        }
    }
};
