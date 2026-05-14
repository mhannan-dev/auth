<?php

namespace App\Http\Resources\Inertia\Accounting;

use App\Domain\Accounting\Accounts\DTO\AccountData;
use App\Models\Account;
use Illuminate\Support\Collection;

class AccountResource
{
    /**
     * @param Collection<AccountData> $accounts
     * @return array
     */
    public static function collection(Collection $accounts): array
    {
        return $accounts->map(fn (AccountData $account) => $account->toArray())->all();
    }

    public static function make(Account|AccountData $account): array
    {
        if ($account instanceof Account) {
            return AccountData::fromModel($account)->toArray();
        }

        return $account->toArray();
    }
}
