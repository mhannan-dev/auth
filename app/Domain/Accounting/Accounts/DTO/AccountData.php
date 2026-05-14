<?php

namespace App\Domain\Accounting\Accounts\DTO;

use App\Models\Account;

class AccountData
{
    public function __construct(
        public ?int $id,
        public int $accountTypeId,
        public ?int $parentId,
        public string $code,
        public string $name,
        public ?string $category = null,
        public int $level = 1,
        public ?string $description = null,
        public float $openingBalance = 0,
        public float $currentBalance = 0,
        public bool $isActive = true,
        public bool $isSystem = false,
        public ?string $accountTypeName = null,
        public ?string $parentName = null,
        public ?string $createdAt = null,
        public ?string $updatedAt = null,
    ) {
    }

    public static function fromModel(Account $account): self
    {
        return new self(
            id: $account->id,
            accountTypeId: $account->account_type_id,
            parentId: $account->parent_id,
            code: $account->code,
            name: $account->name,
            category: $account->category,
            level: $account->level,
            description: $account->description,
            openingBalance: (float) $account->opening_balance,
            currentBalance: (float) $account->current_balance,
            isActive: $account->is_active,
            isSystem: $account->is_system,
            accountTypeName: $account->accountType?->name,
            parentName: $account->parent?->name,
            createdAt: $account->created_at?->toAtomString(),
            updatedAt: $account->updated_at?->toAtomString(),
        );
    }

    public function toPersistence(): array
    {
        return [
            'account_type_id' => $this->accountTypeId,
            'parent_id' => $this->parentId,
            'code' => $this->code,
            'name' => $this->name,
            'category' => $this->category,
            'level' => $this->level,
            'description' => $this->description,
            'opening_balance' => $this->openingBalance,
            'current_balance' => $this->currentBalance,
            'is_active' => $this->isActive,
            'is_system' => $this->isSystem,
        ];
    }

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'account_type_id' => $this->accountTypeId,
            'account_type_name' => $this->accountTypeName,
            'parent_id' => $this->parentId,
            'parent_name' => $this->parentName,
            'code' => $this->code,
            'name' => $this->name,
            'category' => $this->category,
            'level' => $this->level,
            'description' => $this->description,
            'opening_balance' => $this->openingBalance,
            'current_balance' => $this->currentBalance,
            'is_active' => $this->isActive,
            'is_system' => $this->isSystem,
            'created_at' => $this->createdAt,
            'updated_at' => $this->updatedAt,
        ];
    }
}
