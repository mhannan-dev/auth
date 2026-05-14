<?php

namespace Tests\Feature;

use App\Models\ActivityLog;
use App\Models\Group;
use App\Models\Permission;
use App\Models\Todo;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ActivityLoggingTest extends TestCase
{
    use RefreshDatabase;

    public function test_creating_a_user_writes_activity_log(): void
    {
        $admin = User::factory()->create(['is_superuser' => true]);

        $this->actingAs($admin)
            ->post(route('users.store'), [
                'username' => 'audit.user',
                'first_name' => 'Audit',
                'last_name' => 'User',
                'email' => 'audit.user@example.com',
                'password' => 'Password123!',
                'password_confirmation' => 'Password123!',
                'is_active' => true,
                'is_staff' => false,
                'is_superuser' => false,
            ])
            ->assertRedirect(route('users.index'));

        $this->assertDatabaseHas('activity_logs', [
            'user_id' => $admin->id,
            'object_repr' => 'Audit User',
            'action_flag' => ActivityLog::ACTION_CREATE,
        ]);
    }

    public function test_syncing_user_access_writes_activity_log(): void
    {
        $this->seed();

        $admin = User::query()->where('username', 'admin')->firstOrFail();
        $member = User::query()->where('username', 'member')->firstOrFail();
        $group = Group::query()->where('name', 'Managers')->firstOrFail();
        $permission = Permission::query()->where('codename', 'manage_users')->firstOrFail();

        $this->actingAs($admin)
            ->put(route('users.access.sync', $member), [
                'group_ids' => [$group->id],
                'permission_ids' => [$permission->id],
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('activity_logs', [
            'user_id' => $admin->id,
            'object_repr' => $member->name,
            'action_flag' => ActivityLog::ACTION_UPDATE,
        ]);
    }

    public function test_creating_a_todo_writes_activity_log(): void
    {
        $this->seed();

        $admin = User::query()->where('username', 'admin')->firstOrFail();

        $this->actingAs($admin)
            ->post(route('todos.store'), [
                'name' => 'Logged Todo',
                'slug' => '',
                'date' => null,
            ])
            ->assertRedirect();

        $todo = Todo::query()->where('name', 'Logged Todo')->firstOrFail();

        $this->assertDatabaseHas('activity_logs', [
            'user_id' => $admin->id,
            'object_id' => (string) $todo->id,
            'object_repr' => 'Logged Todo',
            'action_flag' => ActivityLog::ACTION_CREATE,
        ]);
    }
}
