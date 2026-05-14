<?php

namespace Tests\Feature;

use App\Models\Todo;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TodoManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_superuser_can_view_todo_index(): void
    {
        $user = User::factory()->create(['is_superuser' => true]);
        Todo::factory()->count(2)->create();

        $this->actingAs($user)
            ->get(route('todos.index'))
            ->assertOk();
    }

    public function test_superuser_can_create_todo(): void
    {
        $user = User::factory()->create(['is_superuser' => true]);

        $this->actingAs($user)
            ->post(route('todos.store'), [
                'name' => 'Enterprise Todo',
                'slug' => '',
                'date' => '2026-05-14T10:30:00+06:00',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('todos', [
            'name' => 'Enterprise Todo',
            'slug' => 'enterprise-todo',
        ]);
    }

    public function test_superuser_can_update_todo(): void
    {
        $user = User::factory()->create(['is_superuser' => true]);
        $todo = Todo::factory()->create([
            'name' => 'Legacy Todo',
            'slug' => 'legacy-todo',
        ]);

        $this->actingAs($user)
            ->put(route('todos.update', $todo), [
                'name' => 'Refactored Todo',
                'slug' => '',
                'date' => null,
            ])
            ->assertRedirect(route('todos.index'));

        $this->assertDatabaseHas('todos', [
            'id' => $todo->id,
            'name' => 'Refactored Todo',
            'slug' => 'refactored-todo',
        ]);
    }

    public function test_superuser_can_delete_todo(): void
    {
        $user = User::factory()->create(['is_superuser' => true]);
        $todo = Todo::factory()->create();

        $this->actingAs($user)
            ->delete(route('todos.destroy', $todo))
            ->assertRedirect(route('todos.index'));

        $this->assertDatabaseMissing('todos', [
            'id' => $todo->id,
        ]);
    }
}
