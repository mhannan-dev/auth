<?php

use App\Models\Account;
use App\Models\AccountType;
use App\Models\ActivityLog;
use App\Models\ContentType;
use App\Models\Group;
use App\Models\Journal;
use App\Models\Permission;
use App\Models\Todo;
use App\Models\User;


return [
    'discovery' => [
        'path' => app_path('Models'),
        'namespace' => 'App\\Models',
        'exclude' => [
            ContentType::class,
            Group::class,
            Permission::class,
            Todo::class,
            AccountType::class,
            Account::class,
            Journal::class,
        ],
        'default_module' => 'app',
        'default_permissions' => ['view', 'create', 'update', 'delete'],
    ],

    'entities' => [
        User::class => [
            'module' => 'auth',
            'model' => 'user',
            'permissions' => [
                ['codename' => 'manage_users', 'name' => 'Can manage users'],
            ],
        ],
        Group::class => [
            'module' => 'auth',
            'model' => 'group',
            'permissions' => [
                ['codename' => 'manage_groups', 'name' => 'Can manage groups'],
            ],
        ],
        Permission::class => [
            'module' => 'auth',
            'model' => 'permission',
            'permissions' => [
                ['codename' => 'manage_permissions', 'name' => 'Can manage permissions'],
            ],
        ],
        Todo::class => [
            'module' => 'productivity',
            'model' => 'todo',
        ],
        AccountType::class => [
            'module' => 'accounting',
            'model' => 'account_type',
        ],
        Account::class => [
            'module' => 'accounting',
            'model' => 'account',
        ],
        Journal::class => [
            'module' => 'accounting',
            'model' => 'journal',
        ],
        ActivityLog::class => [
            'module' => 'audit',
            'model' => 'activity_log',
            'permissions' => [
                ['codename' => 'view_activity_logs', 'name' => 'Can view activity logs'],
            ],
        ],
    ],

    'resources' => [
        [
            'module' => 'system',
            'model' => 'dashboard',
            'permissions' => [
                ['codename' => 'view_dashboard', 'name' => 'Can view dashboard'],
            ],
        ],
    ],

    'assignments' => [
        'groups' => [
            'Administrators' => ['*'],
            'Managers' => ['manage_users', 'view_dashboard'],
            'Members' => ['view_dashboard'],
        ],
        'users' => [
            'admin' => ['manage_users', 'manage_groups', 'manage_permissions', 'view_dashboard'],
        ],
    ],
];
