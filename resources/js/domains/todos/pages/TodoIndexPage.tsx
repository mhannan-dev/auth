import { Head } from '@inertiajs/react';
import { Link, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import DataTable from '@/components/DataTable';
import MetricCard from '@/components/MetricCard';
import PageIntro from '@/components/PageIntro';
import type { Column } from '@/components/DataTable';
import type { TodoRecord } from '@domains/todos/types';
import { formatDate } from '@/lib/format';

type TodoPageProps = {
    todos: TodoRecord[];
};

export default function TodoIndexPage() {
    const { todos } = usePage<TodoPageProps>().props;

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
            header: 'Slug',
            accessor: 'slug',
            sortable: true,
            cell: (row) => (
                <span className="font-mono text-xs text-slate-600">
                    {row.slug || '-'}
                </span>
            ),
        },
        {
            header: 'Scheduled',
            accessor: 'date',
            sortable: true,
            cell: (row) => (
                <span className="text-slate-600">
                    {row.date ? formatDate(row.date) : '-'}
                </span>
            ),
        },
        {
            header: 'Updated',
            accessor: 'updated_at',
            sortable: true,
            cell: (row) => (
                <span className="text-slate-500">
                    {row.updated_at ? formatDate(row.updated_at) : '-'}
                </span>
            ),
        },
        {
            header: 'Actions',
            accessor: 'id',
            cell: (row) => (
                <div className="d-flex gap-2">
                    <Link href={`/todos/${row.id}/edit`} className="btn btn-sm btn-outline-primary">
                        Edit
                    </Link>
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="Todos" />
            <AppLayout title="Todos">
                <PageIntro
                    eyebrow="Productivity"
                    title="Task Records"
                    description="The todo slice is the reference implementation for the service-repository refactor. It now uses strict validation, DTO mapping, and a reusable Inertia form pattern."
                    actions={
                        <Link href="/todos/create" className="btn btn-primary">
                            Create Todo
                        </Link>
                    }
                />

                <div className="row" style={{ marginBottom: '24px' }}>
                    <div className="col-lg-4 col-12" style={{ marginBottom: '16px' }}>
                        <MetricCard label="Total Records" value={todos.length} icon="fas fa-list-check" color="info" />
                    </div>
                    <div className="col-lg-4 col-12" style={{ marginBottom: '16px' }}>
                        <MetricCard label="Scheduled Items" value={todos.filter((todo) => Boolean(todo.date)).length} icon="fas fa-calendar-check" color="success" />
                    </div>
                    <div className="col-lg-4 col-12" style={{ marginBottom: '16px' }}>
                        <MetricCard label="Unique Slugs" value={new Set(todos.map((todo) => todo.slug).filter(Boolean)).size} icon="fas fa-link" color="primary" />
                    </div>
                </div>

                <DataTable
                    data={todos}
                    columns={columns}
                    keyExtractor={(row) => row.id ?? 0}
                    searchPlaceholder="Search todos..."
                    pageSize={10}
                    pageSizeOptions={[5, 10, 20, 50, 100]}
                    selectable={false}
                />
            </AppLayout>
        </>
    );
}
