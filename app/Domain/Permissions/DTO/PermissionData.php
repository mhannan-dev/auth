<?php

namespace App\Domain\Permissions\DTO;

use App\Models\Permission;

final readonly class PermissionData
{
    public function __construct(
        public int $id,
        public string $name,
        public int $contentTypeId,
        public string $codename,
    ) {
    }

    public static function fromModel(Permission $permission): self
    {
        return new self(
            $permission->id,
            $permission->name,
            $permission->content_type_id,
            $permission->codename,
        );
    }
}
