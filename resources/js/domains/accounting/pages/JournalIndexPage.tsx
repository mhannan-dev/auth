import { Head, Link, useForm } from '@inertiajs/react';
import { Plus, Trash2, FileText, Calendar, User, ArrowRight } from 'lucide-react';
import AppLayout from '@/layouts/AppLayout';
import DataTable from '@/components/DataTable';
import type { Column } from '@/components/DataTable';
import type { JournalRecord } from '@domains/accounting/types';

type Props = {
    journals: JournalRecord[];
};

export default function JournalIndexPage({ journals }: Props) {
    const destroyForm = useForm({});

    const columns: Column<JournalRecord>[] = [
        {
            header: 'Date',
            accessor: 'date',
            sortable: true,
            cell: (row) => (
                <div className="flex items-center gap-2">
                    <Calendar className="size-4 text-slate-400" />
                    <span className="font-semibold text-slate-900">{row.date}</span>
                </div>
            ),
        },
        {
            header: 'Reference',
            accessor: 'reference',
            sortable: true,
            cell: (row) => <span className="font-mono text-xs font-bold text-slate-600">{row.reference || '-'}</span>,
        },
        {
            header: 'Description',
            accessor: 'description',
            cell: (row) => <span className="text-sm text-slate-500 line-clamp-1">{row.description || 'No description'}</span>,
        },
        {
            header: 'Total Amount',
            accessor: 'total_debit',
            sortable: true,
            cell: (row) => (
                <span className="font-mono font-bold text-slate-900">
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(row.total_debit || 0)}
                </span>
            ),
        },
        {
            header: 'Created By',
            accessor: 'creator_name',
            cell: (row) => (
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <User className="size-3" />
                    {row.creator_name}
                </div>
            ),
        },
        {
            header: 'Actions',
            accessor: 'id',
            cell: (row) => (
                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-all"
                        onClick={() => {
                            if (confirm('Are you sure you want to delete this journal entry? This will reverse the account balances.')) {
                                destroyForm.delete(`/journals/${row.id}`);
                            }
                        }}
                    >
                        <Trash2 className="size-4" />
                    </button>
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="Journal Entries" />
            <AppLayout title="Journal Entries">
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-lg font-medium text-slate-900">Accounting Journals</h2>
                        <p className="text-sm text-slate-500">Review and manage all double-entry bookkeeping records.</p>
                    </div>
                    <Link href="/journals/create"
                        className="inline-flex items-center gap-1.5 rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 no-underline shadow-sm">
                        <Plus className="size-4" /> New Journal Entry
                    </Link>
                </div>

                <div className="space-y-6">
                    <DataTable
                        data={journals}
                        columns={columns}
                        keyExtractor={(row) => row.id!}
                        searchPlaceholder="Search by reference or description..."
                    />
                </div>
            </AppLayout>
        </>
    );
}
