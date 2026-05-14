<?php

namespace App\Http\Controllers\Accounting;

use App\Domain\Accounting\AccountTypes\Services\AccountTypeService;
use App\Http\Controllers\Controller;
use App\Http\Controllers\Concerns\AuthorizesAclAccess;
use App\Http\Resources\Inertia\Accounting\AccountTypeResource;
use App\Models\AccountType;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class AccountTypeController extends Controller
{
    use AuthorizesAclAccess;

    public function __construct(
        private readonly AccountTypeService $service,
    ) {
    }

    public function index(Request $request)
    {
        $this->ensurePermission($request, 'view_account_type');

        return Inertia::render('Accounting/AccountTypes/Index', [
            'accountTypes' => AccountTypeResource::collection($this->service->index()),
        ]);
    }

    public function create(Request $request)
    {
        $this->ensurePermission($request, 'create_account_type');

        return Inertia::render('Accounting/AccountTypes/Create', [
            'accountType' => [
                'id' => null,
                'parent_id' => null,
                'name' => '',
                'code' => '',
                'description' => '',
                'normal_balance' => 'debit',
                'is_active' => true,
            ],
            'availableParents' => AccountTypeResource::collection($this->service->index()),
        ]);
    }

    public function store(Request $request)
    {
        $this->ensurePermission($request, 'create_account_type');

        $validated = $request->validate([
            'parent_id' => ['nullable', 'integer', Rule::exists('account_types', 'id')],
            'name' => ['required', 'string', 'max:255'],
            'code' => ['required', 'string', 'max:50', Rule::unique('account_types', 'code')],
            'description' => ['nullable', 'string'],
            'normal_balance' => ['required', Rule::in(['debit', 'credit'])],
            'is_active' => ['required', 'boolean'],
        ]);

        $accountType = $this->service->create($validated);

        return to_route('account-types.index')
            ->with('status', "Account Type {$accountType->name} created.");
    }

    public function edit(Request $request, AccountType $accountType)
    {
        $this->ensurePermission($request, 'update_account_type');

        return Inertia::render('Accounting/AccountTypes/Edit', [
            'accountType' => AccountTypeResource::make($accountType),
            'availableParents' => AccountTypeResource::collection(
                $this->service->index()->filter(fn ($type) => $type->id !== $accountType->id)->values()
            ),
        ]);
    }

    public function update(Request $request, AccountType $accountType)
    {
        $this->ensurePermission($request, 'update_account_type');

        $validated = $request->validate([
            'parent_id' => [
                'nullable', 
                'integer', 
                Rule::exists('account_types', 'id'),
                Rule::notIn([$accountType->id]), // Cannot be its own parent
            ],
            'name' => ['required', 'string', 'max:255'],
            'code' => ['required', 'string', 'max:50', Rule::unique('account_types', 'code')->ignore($accountType->id)],
            'description' => ['nullable', 'string'],
            'normal_balance' => ['required', Rule::in(['debit', 'credit'])],
            'is_active' => ['required', 'boolean'],
        ]);

        $updated = $this->service->update($accountType, $validated);

        return to_route('account-types.index')
            ->with('status', "Account Type {$updated->name} updated.");
    }

    public function destroy(Request $request, AccountType $accountType)
    {
        $this->ensurePermission($request, 'delete_account_type');

        try {
            $this->service->delete($accountType);
            return to_route('account-types.index')
                ->with('status', 'Account Type deleted.');
        } catch (\Exception $e) {
            return back()->withErrors(['general' => $e->getMessage()]);
        }
    }
}
