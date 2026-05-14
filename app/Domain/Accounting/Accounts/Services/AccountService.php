<?php

namespace App\Domain\Accounting\Accounts\Services;

use App\Domain\Accounting\Accounts\DTO\AccountData;
use App\Domain\Accounting\Accounts\Repositories\AccountRepositoryInterface;
use App\Models\Account;
use Illuminate\Support\Collection;

class AccountService
{
    public function __construct(
        protected AccountRepositoryInterface $repository
    ) {
    }

    public function all(): Collection
    {
        return $this->repository->all();
    }

    public function create(array $data): AccountData
    {
        $level = 1;
        if (!empty($data['parent_id'])) {
            $parent = Account::find($data['parent_id']);
            if ($parent) {
                $level = $parent->level + 1;
            }
        }

        $dto = new AccountData(
            id: null,
            accountTypeId: $data['account_type_id'],
            parentId: $data['parent_id'] ?? null,
            code: $data['code'],
            name: $data['name'],
            category: $data['category'] ?? null,
            level: $level,
            description: $data['description'] ?? null,
            openingBalance: (float) ($data['opening_balance'] ?? 0),
            currentBalance: (float) ($data['opening_balance'] ?? 0),
            isActive: $data['is_active'] ?? true,
            isSystem: $data['is_system'] ?? false,
        );

        return $this->repository->create($dto);
    }

    public function update(Account $account, array $data): AccountData
    {
        $level = $account->level;
        if (isset($data['parent_id']) && $data['parent_id'] != $account->parent_id) {
            if (!empty($data['parent_id'])) {
                $parent = Account::find($data['parent_id']);
                if ($parent) {
                    $level = $parent->level + 1;
                }
            } else {
                $level = 1;
            }
        }

        $dto = new AccountData(
            id: $account->id,
            accountTypeId: $data['account_type_id'],
            parentId: $data['parent_id'] ?? null,
            code: $data['code'],
            name: $data['name'],
            category: $data['category'] ?? null,
            level: $level,
            description: $data['description'] ?? null,
            openingBalance: (float) ($data['opening_balance'] ?? $account->opening_balance),
            currentBalance: (float) $account->current_balance, // Maintain current balance
            isActive: $data['is_active'] ?? $account->is_active,
            isSystem: $account->is_system,
        );

        return $this->repository->update($account, $dto);
    }

    public function delete(Account $account): void
    {
        if ($account->is_system) {
            throw new \Exception('System accounts cannot be deleted.');
        }

        if ($account->children()->count() > 0) {
            throw new \Exception('Cannot delete account with child accounts.');
        }

        if ($account->journalItems()->count() > 0) {
            throw new \Exception('Cannot delete account with existing transactions.');
        }

        $this->repository->delete($account);
    }

    /**
     * Get accounts as a nested tree structure
     */
    public function getTree(): Collection
    {
        $all = $this->repository->all();
        
        return $this->buildTree($all);
    }

    protected function buildTree(Collection $accounts, ?int $parentId = null): Collection
    {
        $tree = collect();

        foreach ($accounts as $account) {
            if ($account->parentId == $parentId) {
                $children = $this->buildTree($accounts, $account->id);
                $accountArray = $account->toArray();
                $accountArray['children'] = $children;
                $tree->push($accountArray);
            }
        }

        return $tree;
    }
}
