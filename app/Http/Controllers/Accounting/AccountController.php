<?php

namespace App\Http\Controllers\Accounting;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Concerns\AuthorizesAclAccess;
use App\Http\Resources\Inertia\Accounting\AccountResource;
use App\Http\Resources\Inertia\Accounting\AccountTypeResource;
use App\Domain\Accounting\Accounts\Services\AccountService;
use App\Domain\Accounting\AccountTypes\Services\AccountTypeService;
use App\Models\Account;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class AccountController extends Controller
{
    use AuthorizesAclAccess;

    public function __construct(
        protected AccountService $service,
        protected AccountTypeService $accountTypeService
    ) {
    }

    public function index(Request $request)
    {
        $this->ensurePermission($request, 'view_account');

        return Inertia::render('Accounting/Accounts/Index', [
            'accounts' => AccountResource::collection($this->service->all()),
            'tree' => $this->service->getTree(),
        ]);
    }

    public function create(Request $request)
    {
        $this->ensurePermission($request, 'create_account');

        return Inertia::render('Accounting/Accounts/Create', [
            'accountTypes' => AccountTypeResource::collection($this->accountTypeService->index()),
            'availableParents' => AccountResource::collection($this->service->all()),
        ]);
    }

    public function store(Request $request)
    {
        $this->ensurePermission($request, 'create_account');

        $validated = $request->validate([
            'account_type_id' => ['required', 'exists:account_types,id'],
            'parent_id' => ['nullable', 'exists:accounts,id'],
            'code' => ['required', 'string', 'unique:accounts,code'],
            'name' => ['required', 'string', 'max:255'],
            'category' => ['nullable', 'string', 'max:100'],
            'description' => ['nullable', 'string'],
            'opening_balance' => ['nullable', 'numeric'],
            'is_active' => ['required', 'boolean'],
        ]);

        $account = $this->service->create($validated);

        return to_route('accounts.index')
            ->with('status', "Account {$account->name} created successfully.");
    }

    public function edit(Request $request, Account $account)
    {
        $this->ensurePermission($request, 'update_account');

        return Inertia::render('Accounting/Accounts/Edit', [
            'account' => AccountResource::make($account),
            'accountTypes' => AccountTypeResource::collection($this->accountTypeService->index()),
            'availableParents' => AccountResource::collection(
                $this->service->all()->filter(fn ($a) => $a->id !== $account->id)->values()
            ),
        ]);
    }

    public function update(Request $request, Account $account)
    {
        $this->ensurePermission($request, 'update_account');

        $validated = $request->validate([
            'account_type_id' => ['required', 'exists:account_types,id'],
            'parent_id' => [
                'nullable', 
                'exists:accounts,id', 
                Rule::notIn([$account->id])
            ],
            'code' => ['required', 'string', Rule::unique('accounts', 'code')->ignore($account->id)],
            'name' => ['required', 'string', 'max:255'],
            'category' => ['nullable', 'string', 'max:100'],
            'description' => ['nullable', 'string'],
            'opening_balance' => ['nullable', 'numeric'],
            'is_active' => ['required', 'boolean'],
        ]);

        $this->service->update($account, $validated);

        return to_route('accounts.index')
            ->with('status', "Account {$account->name} updated successfully.");
    }

    public function destroy(Request $request, Account $account)
    {
        $this->ensurePermission($request, 'delete_account');

        try {
            $this->service->delete($account);
            return to_route('accounts.index')
                ->with('status', "Account deleted successfully.");
        } catch (\Exception $e) {
            return back()->withErrors(['general' => $e->getMessage()]);
        }
    }
}
