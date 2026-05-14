<?php

namespace Database\Seeders;

use App\Models\AccountType;
use Illuminate\Database\Seeder;

class AccountTypeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $types = [
            [
                'name' => 'Asset',
                'code' => 'ASST',
                'description' => 'Resources owned by a business.',
                'normal_balance' => 'debit',
                'is_default' => true,
            ],
            [
                'name' => 'Liability',
                'code' => 'LIAB',
                'description' => 'Obligations of a business.',
                'normal_balance' => 'credit',
                'is_default' => true,
            ],
            [
                'name' => 'Equity',
                'code' => 'EQTY',
                'description' => 'Owner\'s claim on assets.',
                'normal_balance' => 'credit',
                'is_default' => true,
            ],
            [
                'name' => 'Revenue',
                'code' => 'REVN',
                'description' => 'Income earned from business activities.',
                'normal_balance' => 'credit',
                'is_default' => true,
            ],
            [
                'name' => 'Cost of Goods Sold',
                'code' => 'COGS',
                'description' => 'Direct costs attributable to the production of the goods sold.',
                'normal_balance' => 'debit',
                'is_default' => true,
            ],
            [
                'name' => 'Expense',
                'code' => 'EXPN',
                'description' => 'Costs incurred to earn revenue.',
                'normal_balance' => 'debit',
                'is_default' => true,
            ],
            [
                'name' => 'Other Income',
                'code' => 'OINC',
                'description' => 'Income from non-operating activities.',
                'normal_balance' => 'credit',
                'is_default' => true,
            ],
            [
                'name' => 'Other Expense',
                'code' => 'OEXP',
                'description' => 'Expenses from non-operating activities.',
                'normal_balance' => 'debit',
                'is_default' => true,
            ],
        ];

        foreach ($types as $type) {
            AccountType::query()->updateOrCreate(['code' => $type['code']], $type);
        }
    }
}
