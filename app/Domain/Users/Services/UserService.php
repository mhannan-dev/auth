<?php

namespace App\Domain\Users\Services;

use App\Domain\Users\Repositories\UserRepositoryInterface;
use App\Models\Permission;
use App\Models\User;
use App\Services\AclAssignmentService;
use App\Services\ActivityLogService;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class UserService
{
    public function __construct(
        private readonly UserRepositoryInterface $repository,
        private readonly AclAssignmentService $aclAssignmentService,
        private readonly ActivityLogService $activityLogService,
    ) {
    }

    /**
     * @return Collection<int, array{
     *     id: int,
     *     username: string,
     *     name: string,
     *     email: string,
     *     is_active: bool,
     *     is_staff: bool,
     *     is_superuser: bool,
     *     last_login: string|null,
     *     date_joined: string|null,
     *     groups: \Illuminate\Support\Collection<int, string>,
     *     group_ids: \Illuminate\Support\Collection<int, int>,
     *     permissions: \Illuminate\Support\Collection<int, array{id: int, name: string, codename: string}>,
     *     permission_ids: \Illuminate\Support\Collection<int, int>,
     *     effective_permissions: \Illuminate\Support\Collection<int, string>
     * }>
     */
    public function index(): Collection
    {
        return $this->repository
            ->paginateForIndex()
            ->map(fn (User $user, int $_key) => $this->transformUser($user));
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    public function create(array $payload): User
    {
        $user = $this->repository->create([
            'username' => (string) $payload['username'],
            'first_name' => (string) $payload['first_name'],
            'last_name' => $payload['last_name'],
            'email' => (string) $payload['email'],
            'password' => (string) $payload['password'],
            'is_active' => (bool) ($payload['is_active'] ?? true),
            'is_staff' => (bool) ($payload['is_staff'] ?? false),
            'is_superuser' => (bool) ($payload['is_superuser'] ?? false),
            'date_joined' => Carbon::now(),
        ]);

        $this->activityLogService->logCreated($user, "Created user {$user->name}.");

        return $user;
    }

    /**
     * @return array{
     *     user: array<string, mixed>,
     *     availableGroups: \Illuminate\Support\Collection<int, array{id: int, name: string}>,
     *     availablePermissions: \Illuminate\Support\Collection<int, array{id: int, name: string, codename: string, scope: string}>
     * }
     */
    public function accessEditor(User $user): array
    {
        $user = $this->repository->loadWithAccessRelations($user);

        return [
            'user' => $this->transformUser($user),
            'availableGroups' => $this->repository->availableGroups(),
            'availablePermissions' => $this->repository
                ->availablePermissions()
                ->map(fn (Permission $permission, int $_key) => [
                    'id' => $permission->id,
                    'name' => $permission->name,
                    'codename' => $permission->codename,
                    'scope' => $permission->contentType
                        ? "{$permission->contentType->app_label}.{$permission->contentType->model}"
                        : 'system',
                ]),
        ];
    }

    /**
     * @param  array<int, int>  $groupIds
     * @param  array<int, int>  $permissionIds
     */
    public function syncAccess(User $user, array $groupIds, array $permissionIds): void
    {
        $this->aclAssignmentService->syncUserAccess($user, $groupIds, $permissionIds);

        $this->activityLogService->logUpdated(
            $user->refresh(),
            "Updated access assignments for {$user->name}.",
        );
    }

    public function delete(User $user): void
    {
        $snapshot = [
            'id' => $user->id,
            'name' => $user->name,
            'avatar_path' => $user->avatar_path,
        ];

        DB::transaction(function () use ($user, $snapshot): void {
            $this->repository->clearAccess($user);
            $this->repository->deleteActivityLogsForActor($user);
            $this->deleteAvatar((string) ($snapshot['avatar_path'] ?? ''));
            $this->repository->delete($user);
        });

        $this->activityLogService->logDeleted(
            User::class,
            $snapshot['id'],
            (string) $snapshot['name'],
            "Deleted user {$snapshot['name']}.",
        );
    }

    /**
     * @return array{
     *     id: int,
     *     username: string,
     *     name: string,
     *     email: string,
     *     is_active: bool,
     *     is_staff: bool,
     *     is_superuser: bool,
     *     last_login: string|null,
     *     date_joined: string|null,
     *     groups: \Illuminate\Support\Collection<int, string>,
     *     group_ids: \Illuminate\Support\Collection<int, int>,
     *     permissions: \Illuminate\Support\Collection<int, array{id: int, name: string, codename: string}>,
     *     permission_ids: \Illuminate\Support\Collection<int, int>,
     *     effective_permissions: \Illuminate\Support\Collection<int, string>
     * }
     */
    private function transformUser(User $user): array
    {
        return [
            'id' => $user->id,
            'username' => $user->username,
            'name' => $user->name,
            'email' => $user->email,
            'is_active' => $user->is_active,
            'is_staff' => $user->is_staff,
            'is_superuser' => $user->is_superuser,
            'last_login' => optional($user->last_login)?->toDateTimeString(),
            'date_joined' => optional($user->date_joined)?->toDateTimeString(),
            'groups' => $user->groups->pluck('name')->values(),
            'group_ids' => $user->groups->pluck('id')->values(),
            'permissions' => $user->permissions->map(fn (Permission $permission, int $_key) => [
                'id' => $permission->id,
                'name' => $permission->name,
                'codename' => $permission->codename,
            ])->values(),
            'permission_ids' => $user->permissions->pluck('id')->values(),
            'effective_permissions' => $user->allPermissions()->pluck('codename')->values(),
        ];
    }

    private function deleteAvatar(string $avatarPath): void
    {
        if ($avatarPath === '') {
            return;
        }
        $path = parse_url($avatarPath, PHP_URL_PATH);
        if (is_string($path) && str_contains($path, '/storage/')) {
            Storage::disk('public')->delete(ltrim(str_replace('/storage/', '', $path), '/'));
        }
    }
}
