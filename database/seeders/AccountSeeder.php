<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class AccountSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $asset = \App\Models\AccountType::where('code', 'ASST')->first();
        $liab = \App\Models\AccountType::where('code', 'LIAB')->first();
        $eqty = \App\Models\AccountType::where('code', 'EQTY')->first();
        $revn = \App\Models\AccountType::where('code', 'REVN')->first();
        $cogs = \App\Models\AccountType::where('code', 'COGS')->first();
        $expn = \App\Models\AccountType::where('code', 'EXPN')->first();
        $oinc = \App\Models\AccountType::where('code', 'OINC')->first();
        $oexp = \App\Models\AccountType::where('code', 'OEXP')->first();

        $accounts = [
            // Assets (1000)
            ['account_type_id' => $asset->id, 'code' => '1000', 'name' => 'Cash', 'is_system' => true],
            ['account_type_id' => $asset->id, 'code' => '1100', 'name' => 'Accounts Receivable', 'is_system' => true],
            ['account_type_id' => $asset->id, 'code' => '1200', 'name' => 'Inventory', 'is_system' => true],
            ['account_type_id' => $asset->id, 'code' => '1500', 'name' => 'Equipment', 'is_system' => true],

            // Liabilities (2000)
            ['account_type_id' => $liab->id, 'code' => '2000', 'name' => 'Accounts Payable', 'is_system' => true],
            ['account_type_id' => $liab->id, 'code' => '2100', 'name' => 'Bank Loans', 'is_system' => true],

            // Equity (3000)
            ['account_type_id' => $eqty->id, 'code' => '3000', 'name' => 'Owner Capital', 'is_system' => true],

            // Revenue (4000)
            ['account_type_id' => $revn->id, 'code' => '4000', 'name' => 'Sales Revenue', 'is_system' => true],
            ['account_type_id' => $revn->id, 'code' => '4100', 'name' => 'Service Revenue', 'is_system' => true],

            // COGS (5000)
            ['account_type_id' => $cogs->id, 'code' => '5000', 'name' => 'Cost of Goods Sold', 'is_system' => true],

            // Expenses (6000)
            ['account_type_id' => $expn->id, 'code' => '6000', 'name' => 'Salary Expense', 'is_system' => true],
            ['account_type_id' => $expn->id, 'code' => '6100', 'name' => 'Rent Expense', 'is_system' => true],
            ['account_type_id' => $expn->id, 'code' => '6200', 'name' => 'Utilities', 'is_system' => true],

            // Other Income (7000)
            ['account_type_id' => $oinc->id, 'code' => '7000', 'name' => 'Interest Income', 'is_system' => true],

            // Other Expenses (8000)
            ['account_type_id' => $oexp->id, 'code' => '8000', 'name' => 'Interest Expense', 'is_system' => true],
        ];

        foreach ($accounts as $account) {
            \App\Models\Account::updateOrCreate(['code' => $account['code']], $account);
        }
    }
}
