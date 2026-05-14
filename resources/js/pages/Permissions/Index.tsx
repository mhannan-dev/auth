import { Head, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import DataTable from '@/components/DataTable';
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

    function renderBadges(
        values: string[],
        emptyLabel: string,
        tone: 'sky' | 'emerald' | 'slate',
    ) {
        if (values.length === 0) {
            return (
                <span
                    className="inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium"
                    style={{
                        borderColor: '#cbd5e1',
                        background: '#f8fafc',
                        color: '#64748b',
                    }}
                >
                    {emptyLabel}
                </span>
            );
        }

        const styles = {
            sky: {
                borderColor: '#bae6fd',
                background: '#f0f9ff',
                color: '#0369a1',
            },
            emerald: {
                borderColor: '#a7f3d0',
                background: '#ecfdf5',
                color: '#047857',
            },
            slate: {
                borderColor: '#cbd5e1',
                background: '#f8fafc',
                color: '#475569',
            },
        }[tone];

        return (
            <div className="flex flex-wrap gap-1.5">
                {values.map((value) => (
                    <span
                        key={value}
                        className="inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium"
                        style={styles}
                    >
                        {value}
                    </span>
                ))}
            </div>
        );
    }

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
                renderBadges(
                    row.content_type
                        ? [`${row.content_type.app_label}.${row.content_type.model}`]
                        : [],
                    'Unmapped',
                    'slate',
                )
            ),
        },
        {
            header: 'Groups',
            accessor: 'groups_count',
            sortable: true,
            cell: (row) => (
                <div className="space-y-2">
                    <p className="font-medium m-0 text-sm">{row.groups_count}</p>
                    {renderBadges(row.groups, 'No group inheritance', 'sky')}
                </div>
            ),
        },
        {
            header: 'Direct Users',
            accessor: 'users_count',
            sortable: true,
            cell: (row) => (
                <div className="space-y-2">
                    <p className="font-medium m-0 text-sm">{row.users_count}</p>
                    {renderBadges(row.users, 'No direct assignments', 'emerald')}
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="Permissions" />
            <AppLayout title="Permissions">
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
