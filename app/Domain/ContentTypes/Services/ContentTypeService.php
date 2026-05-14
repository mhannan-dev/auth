<?php

namespace App\Domain\ContentTypes\Services;

use App\Domain\ContentTypes\Repositories\ContentTypeRepositoryInterface;
use App\Models\ContentType;
use App\Models\Permission;
use Illuminate\Support\Collection;

class ContentTypeService
{
    public function __construct(
        private readonly ContentTypeRepositoryInterface $repository,
    ) {
    }

    /**
     * @return Collection<int, array<string, mixed>>
     */
    public function index(): Collection
    {
        return $this->repository
            ->paginateForIndex()
            ->map(fn (ContentType $contentType, int $_key) => [
                'id' => $contentType->id,
                'app_label' => $contentType->app_label,
                'model' => $contentType->model,
                'permissions_count' => $contentType->permissions_count,
                'permissions' => $contentType->permissions->map(fn (Permission $permission, int $_permissionKey) => [
                    'id' => $permission->id,
                    'name' => $permission->name,
                    'codename' => $permission->codename,
                ])->values(),
            ]);
    }
}
