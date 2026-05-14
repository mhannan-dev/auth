<?php

namespace Acl\Database;

use Illuminate\Database\Capsule\Manager as Capsule;

class Migrator
{
    public static function run(): void
    {
        echo "Booting database...\n";
        Connection::boot();

        $schema = Connection::schema();

        echo "Running migrations...\n";

        self::createMigrationsTable($schema);
        self::createUsersTable($schema);
        self::createGroupsTable($schema);
        self::createContentTypesTable($schema);
        self::createPermissionsTable($schema);
        self::createGroupPermissionsTable($schema);
        self::createUserGroupsTable($schema);
        self::createUserUserPermissionsTable($schema);
        self::createAdminLogsTable($schema);
        self::createSessionTable($schema);

        echo "Migrations complete.\n";
    }

    private static function createMigrationsTable($schema): void
    {
        if ($schema->hasTable('migrations')) {
            return;
        }
        $schema->create('migrations', function ($table) {
            $table->integer('id')->primary();
            $table->string('app');
            $table->string('name');
            $table->dateTime('applied');
        });
    }

    private static function createUsersTable($schema): void
    {
        if ($schema->hasTable('users')) {
            return;
        }
        $schema->create('users', function ($table) {
            $table->integer('id')->primary();
            $table->string('password');
            $table->dateTime('last_login')->nullable();
            $table->tinyInteger('is_superuser');
            $table->string('username')->unique();
            $table->string('first_name');
            $table->string('last_name');
            $table->string('email');
            $table->tinyInteger('is_staff');
            $table->tinyInteger('is_active');
            $table->dateTime('date_joined');
        });
    }

    private static function createGroupsTable($schema): void
    {
        if ($schema->hasTable('auth_group')) {
            return;
        }
        $schema->create('auth_group', function ($table) {
            $table->integer('id')->primary();
            $table->string('name')->unique();
        });
    }

    private static function createContentTypesTable($schema): void
    {
        if ($schema->hasTable('content_types')) {
            return;
        }
        $schema->create('content_types', function ($table) {
            $table->integer('id')->primary();
            $table->string('app_label');
            $table->string('model');
            $table->unique(['app_label', 'model']);
        });
    }

    private static function createPermissionsTable($schema): void
    {
        if ($schema->hasTable('auth_permission')) {
            return;
        }
        $schema->create('auth_permission', function ($table) {
            $table->integer('id')->primary();
            $table->string('name');
            $table->integer('content_type_id');
            $table->foreign('content_type_id')->references('id')->on('content_types');
            $table->string('codename');
            $table->unique(['content_type_id', 'codename']);
        });
    }

    private static function createGroupPermissionsTable($schema): void
    {
        if ($schema->hasTable('auth_group_permissions')) {
            return;
        }
        $schema->create('auth_group_permissions', function ($table) {
            $table->integer('id')->primary();
            $table->integer('group_id');
            $table->foreign('group_id')->references('id')->on('auth_group');
            $table->integer('permission_id')->index();
            $table->foreign('permission_id')->references('id')->on('auth_permission');
            $table->unique(['group_id', 'permission_id']);
        });
    }

    private static function createUserGroupsTable($schema): void
    {
        if ($schema->hasTable('auth_user_groups')) {
            return;
        }
        $schema->create('auth_user_groups', function ($table) {
            $table->integer('id')->primary();
            $table->integer('user_id');
            $table->foreign('user_id')->references('id')->on('users');
            $table->integer('group_id')->index();
            $table->foreign('group_id')->references('id')->on('auth_group');
            $table->unique(['user_id', 'group_id']);
        });
    }

    private static function createUserUserPermissionsTable($schema): void
    {
        if ($schema->hasTable('auth_user_user_permissions')) {
            return;
        }
        $schema->create('auth_user_user_permissions', function ($table) {
            $table->integer('id')->primary();
            $table->integer('user_id');
            $table->foreign('user_id')->references('id')->on('users');
            $table->integer('permission_id')->index();
            $table->foreign('permission_id')->references('id')->on('auth_permission');
            $table->unique(['user_id', 'permission_id']);
        });
    }

    private static function createAdminLogsTable($schema): void
    {
        if ($schema->hasTable('admin_logs')) {
            return;
        }
        $schema->create('admin_logs', function ($table) {
            $table->integer('id')->primary();
            $table->dateTime('action_time');
            $table->longText('object_id')->nullable();
            $table->string('object_repr');
            $table->smallInteger('action_flag');
            $table->longText('change_message');
            $table->integer('user_id')->index();
            $table->foreign('user_id')->references('id')->on('users');
            $table->integer('content_type_id')->index()->nullable();
            $table->foreign('content_type_id')->references('id')->on('content_types');
        });
    }

    private static function createSessionTable($schema): void
    {
        if ($schema->hasTable('sessions')) {
            return;
        }
        $schema->create('sessions', function ($table) {
            $table->string('session_key')->primary();
            $table->longText('session_data');
            $table->dateTime('expire_date')->index();
        });
    }
}
