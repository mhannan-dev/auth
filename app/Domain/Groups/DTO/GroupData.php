<?php

namespace App\Domain\Groups\DTO;

use App\Models\Group;

final readonly class GroupData
{
    public function __construct(
        public int $id,
        public string $name,
    ) {
    }

    public static function fromModel(Group $group): self
    {
        return new self($group->id, $group->name);
    }
}
