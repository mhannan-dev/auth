<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ProfileManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_update_profile_avatar(): void
    {
        Storage::fake('public');

        $user = User::factory()->create();

        $this->actingAs($user)
            ->patch(route('profile.update'), [
                'first_name' => 'Updated',
                'last_name' => 'User',
                'email' => 'updated@example.com',
                'avatar' => UploadedFile::fake()->image('avatar.png'),
            ])
            ->assertRedirect();

        $user->refresh();

        $this->assertSame('Updated', $user->first_name);
        $this->assertNotNull($user->avatar_path);
        $this->assertStringContainsString('/storage/avatars/', $user->avatar_path);
        Storage::disk('public')->assertExists(str_replace('/storage/', '', parse_url($user->avatar_path, PHP_URL_PATH) ?? ''));
    }
}
