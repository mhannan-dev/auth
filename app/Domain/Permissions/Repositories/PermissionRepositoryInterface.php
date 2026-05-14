<?php

namespace App\Domain\Permissions\Repositories;

use App\Models\Permission;
use Illuminate\Support\Collection;

interface PermissionRepositoryInterface
{
    /**
     * @return Collection<int, Permission>
     */
    public function paginateForIndex(): Collection;
}
