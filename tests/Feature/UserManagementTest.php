<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_superuser_can_create_user(): void
    {
        $admin = User::factory()->create(['is_superuser' => true]);

        $this->actingAs($admin)
            ->post(route('users.store'), [
                'username' => 'new.user',
                'first_name' => 'New',
                'last_name' => 'User',
                'email' => 'new.user@example.com',
                'password' => 'Password123!',
                'password_confirmation' => 'Password123!',
                'is_active' => true,
                'is_staff' => false,
                'is_superuser' => false,
            ])
            ->assertRedirect(route('users.index'));

        $this->assertDatabaseHas('users', [
            'username' => 'new.user',
            'email' => 'new.user@example.com',
            'first_name' => 'New',
            'last_name' => 'User',
            'is_active' => true,
            'is_staff' => false,
            'is_superuser' => false,
        ]);
    }

    public function test_superuser_can_delete_user(): void
    {
        $admin = User::factory()->create(['is_superuser' => true]);
        $user = User::factory()->create();

        $this->actingAs($admin)
            ->delete(route('users.destroy', $user))
            ->assertRedirect(route('users.index'));

        $this->assertDatabaseMissing('users', [
            'id' => $user->id,
        ]);
    }

    public function test_user_cannot_delete_own_account(): void
    {
        $admin = User::factory()->create(['is_superuser' => true]);

        $this->actingAs($admin)
            ->delete(route('users.destroy', $admin))
            ->assertSessionHasErrors('general');

        $this->assertDatabaseHas('users', [
            'id' => $admin->id,
        ]);
    }
}
