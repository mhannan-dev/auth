import { Head, Link, usePage, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Edit3, Plus, Trash2, Eye } from 'lucide-react';
import AppLayout from '@/layouts/AppLayout';
import ConfirmDeleteModal from '@/components/ConfirmDeleteModal';
import DataTable from '@/components/DataTable';
import type { Column } from '@/components/DataTable';
import type { TodoRecord } from '@domains/todos/types';
import { formatDate } from '@/lib/format';

type TodoPageProps = {
    todos: TodoRecord[];
    totalRecords: number;
    scheduledRecords: number;
};

const getTodoKey = (row: TodoRecord) => row.id ?? 0;

export default function TodoIndexPage() {
    const { todos } = usePage<TodoPageProps>().props;
    const destroyForm = useForm({});
    const bulkDeleteForm = useForm({ ids: [] as number[], _method: 'delete' });
    const [todoPendingDelete, setTodoPendingDelete] = useState<TodoRecord | null>(null);
    const [selectedTodos, setSelectedTodos] = useState<TodoRecord[]>([]);
    const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);

    const columns: Column<TodoRecord>[] = [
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
            cell: (row) => <span className="font-semibold">{row.name}</span>,
        },
        
        {
            header: 'Scheduled',
            accessor: 'date',
            sortable: true,
            cell: (row) => (
                <span className="text-slate-600">{row.date ? formatDate(row.date) : '-'}</span>
            ),
        },
        {
            header: 'Updated',
            accessor: 'updated_at',
            sortable: true,
            cell: (row) => (
                <span className="text-slate-500">{row.updated_at ? formatDate(row.updated_at) : '-'}</span>
            ),
        },
        {
            header: 'Actions',
            accessor: 'id',
            cell: (row) => (
                <div className="flex gap-2">
                    <Link href={`/todos/${row.id}`}
                        className="inline-flex items-center gap-1 rounded border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 no-underline">
                        <Eye className="size-3" /> View
                    </Link>
                    <Link href={`/todos/${row.id}/edit`}
                        className="inline-flex items-center gap-1 rounded border border-[var(--color-primary)] px-3 py-1.5 text-xs font-medium text-[var(--color-primary)] hover:bg-blue-50 no-underline">
                        <Edit3 className="size-3" /> Edit
                    </Link>
                    <button
                        type="button"
                        className="inline-flex items-center gap-1 rounded border border-[var(--color-danger)] px-3 py-1.5 text-xs font-medium text-[var(--color-danger)] hover:bg-red-50"
                        onClick={() => setTodoPendingDelete(row)}
                    >
                        <Trash2 className="size-3" /> Delete
                    </button>
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="Todos" />
            <AppLayout title="Todos">
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        {selectedTodos.length > 0 && (
                            <button
                                type="button"
                                className="inline-flex items-center gap-1.5 rounded border border-[var(--color-danger)] px-4 py-2 text-sm font-semibold text-[var(--color-danger)] hover:bg-red-50"
                                onClick={() => setShowBulkDeleteModal(true)}
                            >
                                <Trash2 className="size-4" /> Delete Selected ({selectedTodos.length})
                            </button>
                        )}
                    </div>
                    <Link href="/todos/create"
                        className="inline-flex items-center gap-1.5 rounded bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 no-underline">
                        <Plus className="size-4" /> Create Todo
                    </Link>
                </div>

                <DataTable
                    data={todos}
                    columns={columns}
                    keyExtractor={getTodoKey}
                    searchPlaceholder="Search todos..."
                    pageSize={10}
                    pageSizeOptions={[5, 10, 20, 50, 100]}
                    selectable
                    onSelectionChange={setSelectedTodos}
                />

                <ConfirmDeleteModal
                    open={todoPendingDelete !== null}
                    title="Delete todo?"
                    message={
                        todoPendingDelete
                            ? `This will permanently delete "${todoPendingDelete.name}". This action cannot be undone.`
                            : ''
                    }
                    processing={destroyForm.processing}
                    onClose={() => setTodoPendingDelete(null)}
                    onConfirm={() => {
                        if (!todoPendingDelete) {
                            return;
                        }
                        destroyForm.delete(`/todos/${todoPendingDelete.id}`, {
                            onSuccess: () => setTodoPendingDelete(null),
                            onError: () => setTodoPendingDelete(null),
                        });
                    }}
                />

                <ConfirmDeleteModal
                    open={showBulkDeleteModal}
                    title="Delete selected todos?"
                    message={`This will permanently delete ${selectedTodos.length} selected ${selectedTodos.length === 1 ? 'todo' : 'todos'}. This action cannot be undone.`}
                    confirmLabel={`Delete ${selectedTodos.length} ${selectedTodos.length === 1 ? 'todo' : 'todos'}`}
                    processing={bulkDeleteForm.processing}
                    onClose={() => setShowBulkDeleteModal(false)}
                    onConfirm={() => {
                        bulkDeleteForm.setData({
                            ids: selectedTodos.map((todo) => todo.id).filter((id): id is number => id !== null),
                            _method: 'delete',
                        });

                        bulkDeleteForm.post('/todos/destroy-many', {
                            onSuccess: () => {
                                setShowBulkDeleteModal(false);
                                setSelectedTodos([]);
                            },
                            onError: () => setShowBulkDeleteModal(false),
                        });
                    }}
                />
            </AppLayout>
        </>
    );
}
