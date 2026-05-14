<?php

namespace App\Http\Controllers\Accounting;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Concerns\AuthorizesAclAccess;
use App\Http\Resources\Inertia\Accounting\AccountResource;
use App\Http\Resources\Inertia\Accounting\JournalResource;
use App\Domain\Accounting\Journals\Services\JournalService;
use App\Domain\Accounting\Accounts\Services\AccountService;
use App\Models\Journal;
use Illuminate\Http\Request;
use Inertia\Inertia;

class JournalController extends Controller
{
    use AuthorizesAclAccess;

    public function __construct(
        protected JournalService $service,
        protected AccountService $accountService
    ) {
    }

    public function index(Request $request)
    {
        $this->ensurePermission($request, 'view_journal');

        return Inertia::render('Accounting/Journals/Index', [
            'journals' => JournalResource::collection($this->service->all()),
        ]);
    }

    public function create(Request $request)
    {
        $this->ensurePermission($request, 'create_journal');

        return Inertia::render('Accounting/Journals/Create', [
            'accounts' => AccountResource::collection($this->accountService->all()),
        ]);
    }

    public function store(Request $request)
    {
        $this->ensurePermission($request, 'create_journal');

        $validated = $request->validate([
            'date' => ['required', 'date'],
            'reference' => ['nullable', 'string', 'max:100'],
            'description' => ['nullable', 'string'],
            'items' => ['required', 'array', 'min:2'],
            'items.*.account_id' => ['required', 'exists:accounts,id'],
            'items.*.debit' => ['nullable', 'numeric', 'min:0'],
            'items.*.credit' => ['nullable', 'numeric', 'min:0'],
            'items.*.description' => ['nullable', 'string'],
        ]);

        try {
            $this->service->create($validated);
            return to_route('journals.index')
                ->with('status', 'Journal entry created successfully.');
        } catch (\Exception $e) {
            return back()->withErrors(['general' => $e->getMessage()])->withInput();
        }
    }

    public function destroy(Request $request, Journal $journal)
    {
        $this->ensurePermission($request, 'delete_journal');

        try {
            $this->service->delete($journal);
            return to_route('journals.index')
                ->with('status', 'Journal entry deleted and balances reversed.');
        } catch (\Exception $e) {
            return back()->withErrors(['general' => $e->getMessage()]);
        }
    }
}
