import { Head, Link, usePage, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Edit3, Plus, Trash2, ChevronRight, ChevronDown, Folder, FileText } from 'lucide-react';
import AppLayout from '@/layouts/AppLayout';
import ConfirmDeleteModal from '@/components/ConfirmDeleteModal';
import { cn } from '@/lib/utils';
import type { AccountRecord } from '@domains/accounting/types';

type AccountPageProps = {
    accounts: { data: AccountRecord[] };
    tree: AccountRecord[];
};

export default function AccountIndexPage() {
    const { tree } = usePage<AccountPageProps>().props;
    const destroyForm = useForm({});
    const [accountPendingDelete, setAccountPendingDelete] = useState<AccountRecord | null>(null);
    const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());

    const toggleExpand = (id: number) => {
        const newExpanded = new Set(expandedIds);
        if (newExpanded.has(id)) {
            newExpanded.delete(id);
        } else {
            newExpanded.add(id);
        }
        setExpandedIds(newExpanded);
    };

    const renderTreeRow = (account: AccountRecord, depth: number = 0) => {
        const hasChildren = account.children && account.children.length > 0;
        const isExpanded = expandedIds.has(account.id!);

        return (
            <div key={account.id} className="contents">
                <div 
                    className={cn(
                        "group grid grid-cols-12 border-b border-slate-100 py-3 hover:bg-slate-50 transition-colors items-center",
                        depth > 0 && "bg-slate-50/30"
                    )}
                >
                    <div className="col-span-5 flex items-center gap-2 pr-4" style={{ paddingLeft: `${depth * 24 + 12}px` }}>
                        {hasChildren ? (
                            <button 
                                onClick={() => toggleExpand(account.id!)}
                                className="p-1 hover:bg-slate-200 rounded transition-colors"
                            >
                                {isExpanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
                            </button>
                        ) : (
                            <span className="w-6" />
                        )}
                        <span className="flex items-center gap-2">
                            {hasChildren ? <Folder className="size-4 text-amber-500 fill-amber-500/20" /> : <FileText className="size-4 text-blue-500 fill-blue-500/20" />}
                            <span className={cn("font-medium", hasChildren ? "text-slate-900" : "text-slate-700")}>
                                {account.name}
                            </span>
                        </span>
                        {account.is_system && (
                            <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">System</span>
                        )}
                    </div>
                    <div className="col-span-1 text-xs font-bold text-slate-500 uppercase tracking-wider">
                        <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700">{account.code}</code>
                    </div>
                    <div className="col-span-2 text-sm text-slate-600">
                        {account.account_type_name}
                    </div>
                    <div className="col-span-2 text-right font-mono text-sm">
                        <span className={cn(
                            account.current_balance < 0 ? "text-rose-600" : account.current_balance > 0 ? "text-emerald-600" : "text-slate-400"
                        )}>
                            {new Intl.NumberFormat('en-US', { minimumFractionDigits: 2 }).format(account.current_balance)}
                        </span>
                    </div>
                    <div className="col-span-2 flex justify-end gap-2 pr-4">
                        <Link 
                            href={`/accounts/${account.id}/edit`}
                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-all"
                        >
                            <Edit3 className="size-4" />
                        </Link>
                        {!account.is_system && (
                            <button
                                type="button"
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-all"
                                onClick={() => setAccountPendingDelete(account)}
                            >
                                <Trash2 className="size-4" />
                            </button>
                        )}
                    </div>
                </div>
                {isExpanded && account.children?.map(child => renderTreeRow(child, depth + 1))}
            </div>
        );
    };

    return (
        <>
            <Head title="Chart of Accounts" />
            <AppLayout title="Chart of Accounts">
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-lg font-medium text-slate-900">Account Hierarchy</h2>
                        <p className="text-sm text-slate-500">Manage your business accounts in a structured tree view.</p>
                    </div>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => {
                                const allIds = new Set<number>();
                                const extractIds = (items: AccountRecord[]) => {
                                    items.forEach(i => {
                                        if (i.children?.length) {
                                            allIds.add(i.id!);
                                            extractIds(i.children);
                                        }
                                    });
                                };
                                extractIds(tree);
                                setExpandedIds(expandedIds.size === allIds.size ? new Set() : allIds);
                            }}
                            className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                            {expandedIds.size > 0 ? "Collapse All" : "Expand All"}
                        </button>
                        <Link href="/accounts/create"
                            className="inline-flex items-center gap-1.5 rounded bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 no-underline shadow-sm shadow-blue-200">
                            <Plus className="size-4" /> Add Account
                        </Link>
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                    <div className="grid grid-cols-12 bg-slate-50/80 border-b border-slate-200 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
                        <div className="col-span-5 pl-12">Name</div>
                        <div className="col-span-1">Code</div>
                        <div className="col-span-2">Type</div>
                        <div className="col-span-2 text-right">Current Balance</div>
                        <div className="col-span-2 text-right pr-6">Actions</div>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {tree.length > 0 ? (
                            tree.map(account => renderTreeRow(account))
                        ) : (
                            <div className="p-12 text-center">
                                <FileText className="size-12 text-slate-200 mx-auto mb-4" />
                                <p className="text-slate-500 font-medium">No accounts found in your chart of accounts.</p>
                                <Link href="/accounts/create" className="text-blue-600 hover:underline text-sm mt-2 inline-block">Create your first account</Link>
                            </div>
                        )}
                    </div>
                </div>

                <ConfirmDeleteModal
                    open={accountPendingDelete !== null}
                    title="Delete Account?"
                    message={
                        accountPendingDelete
                            ? `Are you sure you want to delete "${accountPendingDelete.name}"? This will fail if there are transactions associated with this account.`
                            : ''
                    }
                    processing={destroyForm.processing}
                    onClose={() => setAccountPendingDelete(null)}
                    onConfirm={() => {
                        if (!accountPendingDelete) return;
                        destroyForm.delete(`/accounts/${accountPendingDelete.id}`, {
                            onSuccess: () => setAccountPendingDelete(null),
                            onError: () => setAccountPendingDelete(null),
                        });
                    }}
                />
            </AppLayout>
        </>
    );
}
