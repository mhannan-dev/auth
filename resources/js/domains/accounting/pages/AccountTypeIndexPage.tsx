import { Head, Link, usePage, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import AppLayout from '@/layouts/AppLayout';
import ConfirmDeleteModal from '@/components/ConfirmDeleteModal';
import DataTable from '@/components/DataTable';
import type { Column } from '@/components/DataTable';
import type { AccountTypeRecord } from '@domains/accounting/types';

type AccountTypePageProps = {
    accountTypes: AccountTypeRecord[];
};

const getAccountTypeKey = (row: AccountTypeRecord) => row.id ?? 0;

export default function AccountTypeIndexPage() {
    const { accountTypes } = usePage<AccountTypePageProps>().props;
    const destroyForm = useForm({});
    const [typePendingDelete, setTypePendingDelete] = useState<AccountTypeRecord | null>(null);

    const columns: Column<AccountTypeRecord>[] = [
        {
            header: 'ID',
            accessor: 'id',
            sortable: true,
            cell: (row) => <span className="font-semibold">{row.id}</span>,
        },
        {
            header: 'Name',
            accessor: 'name',
            sortable: true,
            cell: (row) => <span className="font-semibold text-slate-900">{row.name}</span>,
        },
        {
            header: 'Parent Type',
            accessor: 'parent_name',
            sortable: true,
            cell: (row) => row.parent_name ? (
                <span className="text-slate-500">{row.parent_name}</span>
            ) : (
                <span className="text-slate-300 italic">None</span>
            ),
        },
        {
            header: 'Code',
            accessor: 'code',
            sortable: true,
            cell: (row) => <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-bold text-slate-700">{row.code}</code>,
        },
        {
            header: 'Normal Balance',
            accessor: 'normal_balance',
            sortable: true,
            cell: (row) => (
                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                    row.normal_balance === 'debit' 
                        ? 'bg-emerald-100 text-emerald-700' 
                        : 'bg-rose-100 text-rose-700'
                }`}>
                    {row.normal_balance.toUpperCase()}
                </span>
            ),
        },
        {
            header: 'Status',
            accessor: 'is_active',
            sortable: true,
            cell: (row) => (
                <div className="flex gap-2">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        row.is_active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-700'
                    }`}>
                        {row.is_active ? 'Active' : 'Inactive'}
                    </span>
                    {row.is_default && (
                        <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                            System Default
                        </span>
                    )}
                </div>
            ),
        },
        {
            header: 'Actions',
            accessor: 'id',
            cell: (row) => (
                <div className="flex gap-2">
                    <Link href={`/account-types/${row.id}/edit`}
                        className="inline-flex items-center gap-1 rounded border border-[var(--color-primary)] px-3 py-1.5 text-xs font-medium text-[var(--color-primary)] hover:bg-blue-50 no-underline">
                        <Edit3 className="size-3" /> Edit
                    </Link>
                    {!row.is_default && (
                        <button
                            type="button"
                            className="inline-flex items-center gap-1 rounded border border-[var(--color-danger)] px-3 py-1.5 text-xs font-medium text-[var(--color-danger)] hover:bg-red-50"
                            onClick={() => setTypePendingDelete(row)}
                        >
                            <Trash2 className="size-3" /> Delete
                        </button>
                    )}
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="Account Types" />
            <AppLayout title="Account Types">
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-lg font-medium text-slate-900">Chart of Accounts Framework</h2>
                        <p className="text-sm text-slate-500">Manage high-level account categories and their normal balances.</p>
                    </div>
                    <Link href="/account-types/create"
                        className="inline-flex items-center gap-1.5 rounded bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 no-underline">
                        <Plus className="size-4" /> Create Account Type
                    </Link>
                </div>

                <DataTable
                    data={accountTypes}
                    columns={columns}
                    keyExtractor={getAccountTypeKey}
                    searchPlaceholder="Search account types..."
                    pageSize={10}
                />

                <ConfirmDeleteModal
                    open={typePendingDelete !== null}
                    title="Delete Account Type?"
                    message={
                        typePendingDelete
                            ? `This will permanently delete "${typePendingDelete.name}". This action cannot be undone.`
                            : ''
                    }
                    processing={destroyForm.processing}
                    onClose={() => setTypePendingDelete(null)}
                    onConfirm={() => {
                        if (!typePendingDelete) return;
                        destroyForm.delete(`/account-types/${typePendingDelete.id}`, {
                            onSuccess: () => setTypePendingDelete(null),
                            onError: () => setTypePendingDelete(null),
                        });
                    }}
                />
            </AppLayout>
        </>
    );
}
