<?php

namespace App\Domain\Accounting\AccountTypes\Services;

use App\Domain\Accounting\AccountTypes\DTO\AccountTypeData;
use App\Domain\Accounting\AccountTypes\Repositories\AccountTypeRepositoryInterface;
use App\Models\AccountType;
use Illuminate\Support\Collection;

class AccountTypeService
{
    public function __construct(
        private readonly AccountTypeRepositoryInterface $repository,
    ) {
    }

    /**
     * @return Collection<int, AccountTypeData>
     */
    public function index(): Collection
    {
        return $this->repository->all();
    }

    public function create(array $data): AccountTypeData
    {
        $dto = new AccountTypeData(
            id: null,
            parentId: $data['parent_id'] ?? null,
            name: $data['name'],
            code: $data['code'],
            description: $data['description'] ?? null,
            normalBalance: $data['normal_balance'],
            isActive: $data['is_active'] ?? true,
            isDefault: $data['is_default'] ?? false,
        );

        return $this->repository->create($dto);
    }

    public function update(AccountType $accountType, array $data): AccountTypeData
    {
        $dto = new AccountTypeData(
            id: $accountType->id,
            parentId: $data['parent_id'] ?? null,
            name: $data['name'],
            code: $data['code'],
            description: $data['description'] ?? null,
            normalBalance: $data['normal_balance'],
            isActive: $data['is_active'] ?? true,
            isDefault: $accountType->is_default, // Maintain existing is_default status
        );

        return $this->repository->update($accountType, $dto);
    }

    public function delete(AccountType $accountType): void
    {
        if ($accountType->is_default) {
            throw new \Exception('Default account types cannot be deleted.');
        }

        $this->repository->delete($accountType);
    }
}
