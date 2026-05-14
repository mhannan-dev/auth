<?php

namespace App\Domain\Profiles\Services;

use App\Domain\Profiles\Repositories\ProfileRepositoryInterface;
use App\Models\User;
use App\Services\ActivityLogService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class ProfileService
{
    public function __construct(
        private readonly ProfileRepositoryInterface $repository,
        private readonly ActivityLogService $activityLogService,
    ) {
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    public function update(User $user, array $payload, ?UploadedFile $avatar = null): User
    {
        if ($avatar) {
            $existingAvatarPath = $this->avatarStoragePathFromUrl($user->avatar_path);

            if ($existingAvatarPath) {
                Storage::disk('public')->delete($existingAvatarPath);
            }

            $storedPath = $avatar->store('avatars', 'public');
            $payload['avatar_path'] = Storage::disk('public')->url($storedPath);
        }

        $user = $this->repository->update($user, $payload);

        $this->activityLogService->logUpdated(
            $user,
            "Updated profile for {$user->name}.",
        );

        return $user;
    }

    public function updatePassword(User $user, string $password): User
    {
        $user = $this->repository->update($user, [
            'password' => $password,
        ]);

        $this->activityLogService->logUpdated(
            $user,
            "Updated password for {$user->name}.",
        );

        return $user;
    }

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
}
