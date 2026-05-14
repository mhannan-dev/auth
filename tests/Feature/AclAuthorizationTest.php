<?php

namespace Tests\Feature;

use App\Models\Group;
use App\Models\Permission;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AclAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    public function test_member_cannot_access_user_management(): void
    {
        $this->seed();

        $member = User::query()->where('username', 'member')->firstOrFail();

        $this->actingAs($member)
            ->get(route('users.index'))
            ->assertForbidden();
    }

    public function test_manager_can_access_user_management_through_group_permission(): void
    {
        $this->seed();

        $manager = User::query()->where('username', 'manager')->firstOrFail();

        $this->actingAs($manager)
            ->get(route('users.index'))
            ->assertOk();
    }

    public function test_member_can_access_dashboard_with_restricted_data(): void
    {
        $this->seed();

        $member = User::query()->where('username', 'member')->firstOrFail();

        $this->actingAs($member)
            ->get(route('dashboard'))
            ->assertOk();
    }

    public function test_member_cannot_access_todos_without_permission(): void
    {
        $this->seed();

        $member = User::query()->where('username', 'member')->firstOrFail();

        $this->actingAs($member)
            ->get(route('todos.index'))
            ->assertForbidden();
    }

    public function test_admin_can_sync_user_access_assignments(): void
    {
        $this->seed();

        $admin = User::query()->where('username', 'admin')->firstOrFail();
        $member = User::query()->where('username', 'member')->firstOrFail();
        $managers = Group::query()->where('name', 'Managers')->firstOrFail();
        $manageUsers = Permission::query()->where('codename', 'manage_users')->firstOrFail();

        $this->actingAs($admin)
            ->put(route('users.access.sync', $member), [
                'group_ids' => [$managers->id],
                'permission_ids' => [$manageUsers->id],
            ])
            ->assertRedirect();

        $member->refresh();

        $this->assertSame([$managers->id], $member->groups()->pluck('groups.id')->all());
        $this->assertSame(
            [$manageUsers->id],
            $member->permissions()->pluck('permissions.id')->all(),
        );
    }

    public function test_admin_can_open_user_access_assignment_page(): void
    {
        $this->seed();

        $admin = User::query()->where('username', 'admin')->firstOrFail();
        $member = User::query()->where('username', 'member')->firstOrFail();

        $this->actingAs($admin)
            ->get(route('users.access.edit', $member))
            ->assertOk();
    }

    public function test_admin_can_sync_group_permission_assignments(): void
    {
        $this->seed();

        $admin = User::query()->where('username', 'admin')->firstOrFail();
        $members = Group::query()->where('name', 'Members')->firstOrFail();
        $viewDashboard = Permission::query()->where('codename', 'view_dashboard')->firstOrFail();
        $viewTodo = Permission::query()->where('codename', 'view_todo')->firstOrFail();

        $this->actingAs($admin)
            ->put(route('groups.permissions.sync', $members), [
                'permission_ids' => [$viewDashboard->id, $viewTodo->id],
            ])
            ->assertRedirect();

        $actualPermissionIds = $members->permissions()->pluck('permissions.id')->sort()->values()->all();
        $expectedPermissionIds = collect([$viewDashboard->id, $viewTodo->id])->sort()->values()->all();

        $this->assertSame($expectedPermissionIds, $actualPermissionIds);
    }
}
