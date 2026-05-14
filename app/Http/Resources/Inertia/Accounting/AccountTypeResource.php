<?php

namespace App\Http\Resources\Inertia\Accounting;

use App\Domain\Accounting\AccountTypes\DTO\AccountTypeData;
use App\Models\AccountType;
use Illuminate\Support\Collection;

class AccountTypeResource
{
    /**
     * @param  Collection<int, AccountTypeData>  $types
     * @return array<int, array>
     */
    public static function collection(Collection $types): array
    {
        return $types->map(fn (AccountTypeData $type) => $type->toArray())->all();
    }

    /**
     * @return array
     */
    public static function make(AccountType|AccountTypeData $type): array
    {
        if ($type instanceof AccountType) {
            return AccountTypeData::fromModel($type)->toArray();
        }

        return $type->toArray();
    }
}
