<?php

namespace App\Domain\Groups\Repositories;

use App\Models\Group;
use App\Models\Permission;
use Illuminate\Support\Collection;

interface GroupRepositoryInterface
{
    /**
     * @return Collection<int, Group>
     */
    public function paginateForIndex(): Collection;

    /**
     * @return Collection<int, Permission>
     */
    public function availablePermissions(): Collection;
}
