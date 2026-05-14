<?php

namespace App\Domain\Accounting\AccountTypes\Repositories;

use App\Domain\Accounting\AccountTypes\DTO\AccountTypeData;
use App\Models\AccountType;
use Illuminate\Support\Collection;

class EloquentAccountTypeRepository implements AccountTypeRepositoryInterface
{
    public function all(): Collection
    {
        return AccountType::query()
            ->with('parent')
            ->orderBy('id')
            ->get()
            ->map(fn (AccountType $type) => AccountTypeData::fromModel($type));
    }

    public function find(int $id): ?AccountType
    {
        return AccountType::query()->find($id);
    }

    public function create(AccountTypeData $data): AccountTypeData
    {
        $accountType = AccountType::query()->create($data->toPersistence());

        return AccountTypeData::fromModel($accountType->refresh());
    }

    public function update(AccountType $accountType, AccountTypeData $data): AccountTypeData
    {
        $accountType->fill($data->toPersistence());
        $accountType->save();

        return AccountTypeData::fromModel($accountType->refresh());
    }

    public function delete(AccountType $accountType): void
    {
        $accountType->delete();
    }
}
