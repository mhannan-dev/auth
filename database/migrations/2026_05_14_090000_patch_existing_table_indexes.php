<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->unique('email', 'users_email_unique');
            $table->index(['is_active', 'is_staff', 'is_superuser'], 'users_acl_flags_index');
        });

        Schema::table('todos', function (Blueprint $table) {
            $table->unique('slug', 'todos_slug_unique');
            $table->index('date', 'todos_date_index');
        });

        Schema::table('activity_logs', function (Blueprint $table) {
            $table->index(['user_id', 'action_time'], 'activity_logs_user_action_time_index');
            $table->index(['content_type_id', 'action_time'], 'activity_logs_content_type_action_time_index');
            $table->index('action_flag', 'activity_logs_action_flag_index');
        });

        Schema::table('permissions', function (Blueprint $table) {
            $table->index('codename', 'permissions_codename_index');
        });
    }

    public function down(): void
    {
        Schema::table('permissions', function (Blueprint $table) {
            $table->dropIndex('permissions_codename_index');
        });

        Schema::table('activity_logs', function (Blueprint $table) {
            $table->dropIndex('activity_logs_user_action_time_index');
            $table->dropIndex('activity_logs_content_type_action_time_index');
            $table->dropIndex('activity_logs_action_flag_index');
        });

        Schema::table('todos', function (Blueprint $table) {
            $table->dropUnique('todos_slug_unique');
            $table->dropIndex('todos_date_index');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique('users_email_unique');
            $table->dropIndex('users_acl_flags_index');
        });
    }
};
