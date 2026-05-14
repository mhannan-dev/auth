<?php

namespace App\Domain\Permissions\Services;

use App\Domain\Permissions\Repositories\PermissionRepositoryInterface;
use App\Models\Permission;
use App\Models\User;
use Illuminate\Support\Collection;

class PermissionService
{
    public function __construct(
        private readonly PermissionRepositoryInterface $repository,
    ) {
    }

    /**
     * @return Collection<int, array<string, mixed>>
     */
    public function index(): Collection
    {
        return $this->repository
            ->paginateForIndex()
            ->map(fn (Permission $permission, int $_key) => [
                'id' => $permission->id,
                'name' => $permission->name,
                'codename' => $permission->codename,
                'content_type' => $permission->contentType ? [
                    'id' => $permission->contentType->id,
                    'app_label' => $permission->contentType->app_label,
                    'model' => $permission->contentType->model,
                ] : null,
                'groups_count' => $permission->groups_count,
                'users_count' => $permission->users_count,
                'groups' => $permission->groups->pluck('name')->values(),
                'users' => $permission->users->map(fn (User $user, int $_userKey) => $user->name)->values(),
            ]);
    }
}
