<?php

namespace App\Domain\Accounting\AccountTypes\Repositories;

use App\Domain\Accounting\AccountTypes\DTO\AccountTypeData;
use App\Models\AccountType;
use Illuminate\Support\Collection;

interface AccountTypeRepositoryInterface
{
    /**
     * @return Collection<int, AccountTypeData>
     */
    public function all(): Collection;

    public function find(int $id): ?AccountType;

    public function create(AccountTypeData $data): AccountTypeData;

    public function update(AccountType $accountType, AccountTypeData $data): AccountTypeData;

    public function delete(AccountType $accountType): void;
}
