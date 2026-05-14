<?php

namespace App\Domain\Accounting\Accounts\Repositories;

use App\Domain\Accounting\Accounts\DTO\AccountData;
use App\Models\Account;
use Illuminate\Support\Collection;

interface AccountRepositoryInterface
{
    /**
     * @return Collection<AccountData>
     */
    public function all(): Collection;

    public function findById(int $id): ?AccountData;

    public function findByCode(string $code): ?AccountData;

    public function create(AccountData $data): AccountData;

    public function update(Account $account, AccountData $data): AccountData;

    public function delete(Account $account): void;
}
