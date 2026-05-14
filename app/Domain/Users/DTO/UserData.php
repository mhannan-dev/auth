<?php

namespace App\Domain\Users\DTO;

use App\Models\User;

final readonly class UserData
{
    public function __construct(
        public int $id,
        public ?string $lastLogin,
        public bool $isSuperuser,
        public string $username,
        public string $firstName,
        public string $lastName,
        public string $email,
        public bool $isStaff,
        public bool $isActive,
        public ?string $dateJoined,
        public ?string $createdAt,
        public ?string $updatedAt,
    ) {
    }

    public static function fromModel(User $user): self
    {
        return new self(
            $user->id,
            $user->last_login?->toAtomString(),
            $user->is_superuser,
            $user->username,
            $user->first_name,
            $user->last_name,
            $user->email,
            $user->is_staff,
            $user->is_active,
            $user->date_joined?->toAtomString(),
            $user->created_at?->toAtomString(),
            $user->updated_at?->toAtomString(),
        );
    }
}
