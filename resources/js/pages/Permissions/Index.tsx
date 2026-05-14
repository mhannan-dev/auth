import { Head, usePage } from '@inertiajs/react';
import { Shield, Link2, User } from 'lucide-react';
import AppLayout from '@/layouts/AppLayout';
import DataTable from '@/components/DataTable';
import MetricCard from '@/components/MetricCard';
import PageIntro from '@/components/PageIntro';
import type { Column } from '@/components/DataTable';

type PermissionRow = {
    id: number;
    name: string;
    codename: string;
    content_type: {
        id: number;
        app_label: string;
        model: string;
    } | null;
    groups_count: number;
    users_count: number;
    groups: string[];
    users: string[];
};

type PermissionsPageProps = {
    permissions: PermissionRow[];
};

export default function PermissionsIndex() {
    const { permissions } = usePage<PermissionsPageProps>().props;

    const columns: Column<PermissionRow>[] = [
        {
            header: 'Permission',
            accessor: 'name',
            sortable: true,
            cell: (row) => (
                <div>
                    <p className="font-semibold m-0 text-sm">{row.name}</p>
                    <p className="text-xs m-0 mt-0.5" style={{ color: '#6c757d' }}>{row.codename}</p>
                </div>
            ),
        },
        {
            header: 'Content Type',
            accessor: (row) =>
                row.content_type
                    ? `${row.content_type.app_label}.${row.content_type.model}`
                    : '',
            cell: (row) => (
                <span style={{ color: '#495057' }}>
                    {row.content_type
                        ? `${row.content_type.app_label}.${row.content_type.model}`
                        : 'Unmapped'}
                </span>
            ),
        },
        {
            header: 'Groups',
            accessor: 'groups_count',
            sortable: true,
            cell: (row) => (
                <div>
                    <p className="font-medium m-0 text-sm">{row.groups_count}</p>
                    <p className="text-xs m-0 mt-0.5" style={{ color: '#6c757d' }}>
                        {row.groups.length > 0 ? row.groups.join(', ') : 'No group inheritance'}
                    </p>
                </div>
            ),
        },
        {
            header: 'Direct Users',
            accessor: 'users_count',
            sortable: true,
            cell: (row) => (
                <div>
                    <p className="font-medium m-0 text-sm">{row.users_count}</p>
                    <p className="text-xs m-0 mt-0.5" style={{ color: '#6c757d' }}>
                        {row.users.length > 0 ? row.users.join(', ') : 'No direct assignments'}
                    </p>
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="Permissions" />
            <AppLayout title="Permissions">
                <PageIntro
                    eyebrow="Access Control"
                    title="Permission Catalog"
                    description="Browse the full permission matrix with its linked content type, group inheritance, and direct user assignments. This layout is meant for quick auditing and cleaner reasoning."
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                    <MetricCard label="Permissions" value={permissions.length} icon={Shield} color="primary" />
                    <MetricCard label="Group Links" value={permissions.reduce((sum, p) => sum + p.groups_count, 0)} icon={Link2} color="success" />
                    <MetricCard label="Direct User Links" value={permissions.reduce((sum, p) => sum + p.users_count, 0)} icon={User} color="warning" />
                </div>

                <DataTable
                    data={permissions}
                    columns={columns}
                    keyExtractor={(row) => row.id}
                    searchPlaceholder="Search permissions..."
                    pageSize={10}
                    selectable={false}
                />
            </AppLayout>
        </>
    );
}
