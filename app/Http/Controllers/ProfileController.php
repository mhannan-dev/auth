<?php

namespace App\Http\Controllers;

use App\Http\Requests\Profile\UpdatePasswordRequest;
use App\Http\Requests\Profile\UpdateProfileRequest;
use App\Services\ActivityLogService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    private function avatarStoragePathFromUrl(?string $avatarUrl): ?string
    {
        if (! $avatarUrl) {
            return null;
        }

        $path = parse_url($avatarUrl, PHP_URL_PATH);

        if (! is_string($path) || ! str_contains($path, '/storage/')) {
            return null;
        }

        return ltrim(str_replace('/storage/', '', $path), '/');
    }

    public function edit(Request $request): Response
    {
        return Inertia::render('Profile/Edit');
    }

    public function update(UpdateProfileRequest $request): RedirectResponse
    {
        $user = $request->user();
        $payload = $request->profileData();

        if ($request->hasFile('avatar')) {
            $existingAvatarPath = $this->avatarStoragePathFromUrl($user->avatar_path);

            if ($existingAvatarPath) {
                Storage::disk('public')->delete($existingAvatarPath);
            }

            $storedPath = $request->file('avatar')->store('avatars', 'public');
            $payload['avatar_path'] = Storage::disk('public')->url($storedPath);
        }

        $user->update($payload);

        app(ActivityLogService::class)->logUpdated(
            $user->refresh(),
            "Updated profile for {$user->name}.",
        );

        return back()->with('status', 'Profile updated successfully.');
    }

    public function editPassword(Request $request): Response
    {
        return Inertia::render('Profile/Password');
    }

    public function updatePassword(UpdatePasswordRequest $request): RedirectResponse
    {
        $user = $request->user();

        $user->update([
            'password' => $request->validated('password'),
        ]);

        app(ActivityLogService::class)->logUpdated(
            $user->refresh(),
            "Updated password for {$user->name}.",
        );

        return back()->with('status', 'Password updated successfully.');
    }
}
