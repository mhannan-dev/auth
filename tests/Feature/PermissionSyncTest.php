<?php

namespace Tests\Feature;

use App\Models\ContentType;
use App\Models\Group;
use App\Models\Permission;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PermissionSyncTest extends TestCase
{
    use RefreshDatabase;

    public function test_permissions_are_synced_from_seed_configuration(): void
    {
        $this->seed();

        $this->assertDatabaseHas('content_types', [
            'app_label' => 'auth',
            'model' => 'user',
        ]);

        $this->assertDatabaseHas('permissions', [
            'codename' => 'manage_users',
        ]);

        $this->assertDatabaseHas('permissions', [
            'codename' => 'view_dashboard',
        ]);

        $administrators = Group::query()->where('name', 'Administrators')->firstOrFail();
        $this->assertGreaterThan(0, $administrators->permissions()->count());

        $admin = User::query()->where('username', 'admin')->firstOrFail();
        $this->assertTrue($admin->hasPermission('manage_permissions'));
        $this->assertTrue($admin->hasPermission('view_dashboard'));
    }

    public function test_sync_discovers_new_entities_from_configured_model_path(): void
    {
        config()->set('acl.discovery.path', base_path('tests/Fixtures/Models'));
        config()->set('acl.discovery.namespace', 'Tests\\Fixtures\\Models');
        config()->set('acl.discovery.exclude', []);
        config()->set('acl.entities', []);
        config()->set('acl.resources', []);
        config()->set('acl.assignments.groups', []);
        config()->set('acl.assignments.users', []);

        $this->artisan('permissions:sync')
            ->expectsOutputToContain('Definitions scanned: 1')
            ->assertExitCode(0);

        $this->assertDatabaseHas('content_types', [
            'app_label' => 'billing',
            'model' => 'invoice',
        ]);

        $this->assertDatabaseHas('permissions', [
            'codename' => 'view_invoice',
        ]);

        $this->assertDatabaseHas('permissions', [
            'codename' => 'delete_invoice',
        ]);

        $contentType = ContentType::query()->where([
            'app_label' => 'billing',
            'model' => 'invoice',
        ])->firstOrFail();

        $this->assertSame(4, Permission::query()->where('content_type_id', $contentType->id)->count());
    }
}
