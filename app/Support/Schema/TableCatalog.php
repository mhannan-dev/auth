<?php

namespace App\Support\Schema;

class TableCatalog
{
    /**
     * @return array<string, array{name: string, model: string, route: string, page: string, columns: array<int, string>}>
     */
    public static function definitions(): array
    {
        return [
            'users' => [
                'name' => 'Users',
                'model' => 'User',
                'route' => 'users',
                'page' => 'Users',
                'columns' => ['id', 'username', 'first_name', 'last_name', 'email', 'is_staff', 'is_superuser', 'is_active', 'last_login', 'date_joined', 'created_at', 'updated_at'],
            ],
            'groups' => [
                'name' => 'Groups',
                'model' => 'Group',
                'route' => 'groups',
                'page' => 'Groups',
                'columns' => ['id', 'name'],
            ],
            'permissions' => [
                'name' => 'Permissions',
                'model' => 'Permission',
                'route' => 'permissions',
                'page' => 'Permissions',
                'columns' => ['id', 'name', 'content_type_id', 'codename'],
            ],
            'group_permissions' => [
                'name' => 'Group Permissions',
                'model' => 'GroupPermission',
                'route' => 'group-permissions',
                'page' => 'GroupPermissions',
                'columns' => ['id', 'group_id', 'permission_id'],
            ],
            'user_groups' => [
                'name' => 'User Groups',
                'model' => 'UserGroup',
                'route' => 'user-groups',
                'page' => 'UserGroups',
                'columns' => ['id', 'user_id', 'group_id'],
            ],
            'user_permissions' => [
                'name' => 'User Permissions',
                'model' => 'UserPermission',
                'route' => 'user-permissions',
                'page' => 'UserPermissions',
                'columns' => ['id', 'user_id', 'permission_id'],
            ],
            'activity_logs' => [
                'name' => 'Activity Logs',
                'model' => 'ActivityLog',
                'route' => 'activity-logs',
                'page' => 'ActivityLogs',
                'columns' => ['id', 'action_time', 'object_id', 'object_repr', 'action_flag', 'change_message', 'user_id', 'content_type_id'],
            ],
            'content_types' => [
                'name' => 'Content Types',
                'model' => 'ContentType',
                'route' => 'content-types',
                'page' => 'ContentTypes',
                'columns' => ['id', 'app_label', 'model'],
            ],
            'todos' => [
                'name' => 'Todos',
                'model' => 'Todo',
                'route' => 'todos',
                'page' => 'Todo',
                'columns' => ['id', 'name', 'slug', 'date', 'created_at', 'updated_at'],
            ],
        ];
    }

    /**
     * @return array{name: string, model: string, route: string, page: string, columns: array<int, string>}
     */
    public static function definition(string $table): array
    {
        return static::definitions()[$table] ?? throw new \InvalidArgumentException("Unsupported table [{$table}].");
    }
}
