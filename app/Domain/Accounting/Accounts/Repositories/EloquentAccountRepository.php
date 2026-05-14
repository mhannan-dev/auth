<?php

namespace App\Domain\Accounting\Accounts\Repositories;

use App\Domain\Accounting\Accounts\DTO\AccountData;
use App\Models\Account;
use Illuminate\Support\Collection;

class EloquentAccountRepository implements AccountRepositoryInterface
{
    public function all(): Collection
    {
        return Account::query()
            ->with(['accountType', 'parent'])
            ->orderBy('code')
            ->get()
            ->map(fn (Account $account) => AccountData::fromModel($account));
    }

    public function findById(int $id): ?AccountData
    {
        $account = Account::query()->with(['accountType', 'parent'])->find($id);
        return $account ? AccountData::fromModel($account) : null;
    }

    public function findByCode(string $code): ?AccountData
    {
        $account = Account::query()->with(['accountType', 'parent'])->where('code', $code)->first();
        return $account ? AccountData::fromModel($account) : null;
    }

    public function create(AccountData $data): AccountData
    {
        $account = Account::create($data->toPersistence());
        return AccountData::fromModel($account);
    }

    public function update(Account $account, AccountData $data): AccountData
    {
        $account->update($data->toPersistence());
        return AccountData::fromModel($account->fresh(['accountType', 'parent']));
    }

    public function delete(Account $account): void
    {
        $account->delete();
    }
}
