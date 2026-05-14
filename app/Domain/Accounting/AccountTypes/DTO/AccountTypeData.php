<?php

namespace App\Domain\Accounting\AccountTypes\DTO;

use App\Models\AccountType;

final readonly class AccountTypeData
{
    public function __construct(
        public ?int $id,
        public ?int $parentId,
        public string $name,
        public string $code,
        public ?string $description,
        public string $normalBalance,
        public bool $isActive,
        public bool $isDefault,
        public ?string $createdAt = null,
        public ?string $updatedAt = null,
        public ?string $parentName = null,
    ) {
    }

    public static function fromModel(AccountType $accountType): self
    {
        return new self(
            id: $accountType->id,
            parentId: $accountType->parent_id,
            name: $accountType->name,
            code: $accountType->code,
            description: $accountType->description,
            normalBalance: $accountType->normal_balance,
            isActive: $accountType->is_active,
            isDefault: $accountType->is_default,
            createdAt: $accountType->created_at?->toAtomString(),
            updatedAt: $accountType->updated_at?->toAtomString(),
            parentName: $accountType->parent?->name,
        );
    }

    /**
     * @return array{parent_id: int|null, name: string, code: string, description: string|null, normal_balance: string, is_active: bool, is_default: bool}
     */
    public function toPersistence(): array
    {
        return [
            'parent_id' => $this->parentId,
            'name' => $this->name,
            'code' => $this->code,
            'description' => $this->description,
            'normal_balance' => $this->normalBalance,
            'is_active' => $this->isActive,
            'is_default' => $this->isDefault,
        ];
    }

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'parent_id' => $this->parentId,
            'parent_name' => $this->parentName,
            'name' => $this->name,
            'code' => $this->code,
            'description' => $this->description,
            'normal_balance' => $this->normalBalance,
            'is_active' => $this->isActive,
            'is_default' => $this->isDefault,
            'created_at' => $this->createdAt,
            'updated_at' => $this->updatedAt,
        ];
    }
}
