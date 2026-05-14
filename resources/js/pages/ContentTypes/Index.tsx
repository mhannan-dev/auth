import { Head, usePage } from '@inertiajs/react';
import { List, Shield, Boxes } from 'lucide-react';
import AppLayout from '@/layouts/AppLayout';
import DataTable from '@/components/DataTable';
import MetricCard from '@/components/MetricCard';
import type { Column } from '@/components/DataTable';

type ContentTypeRow = {
    id: number;
    app_label: string;
    model: string;
    permissions_count: number;
    permissions: Array<{
        id: number;
        name: string;
        codename: string;
    }>;
};

type ContentTypesPageProps = {
    contentTypes: ContentTypeRow[];
};

export default function ContentTypesIndex() {
    const { contentTypes } = usePage<ContentTypesPageProps>().props;

    const columns: Column<ContentTypeRow>[] = [
        {
            header: 'Module',
            accessor: 'app_label',
            sortable: true,
            cell: (row) => (
                <div>
                    <p className="font-semibold m-0 text-sm">{row.app_label}</p>
                    <p className="text-xs m-0 mt-0.5" style={{ color: '#6c757d' }}>{row.model}</p>
                </div>
            ),
        },
        {
            header: 'Entity',
            accessor: 'model',
            sortable: true,
            cell: (row) => (
                <span
                    className="inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]"
                    style={{
                        background: '#ecfeef',
                        color: '#15803d',
                    }}
                >
                    {row.model}
                </span>
            ),
        },
        {
            header: 'Permissions',
            accessor: 'permissions_count',
            sortable: true,
            cell: (row) => (
                <div>
                    <p className="font-medium m-0 text-sm">{row.permissions_count}</p>
                    {row.permissions.length > 0 ? (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                            {row.permissions.map((permission) => (
                                <span
                                    key={permission.id}
                                    className="inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold"
                                    style={{
                                        background: '#e0ecff',
                                        color: '#1d4ed8',
                                    }}
                                >
                                    {permission.codename}
                                </span>
                            ))}
                        </div>
                    ) : (
                        <p className="text-xs m-0 mt-0.5" style={{ color: '#6c757d' }}>
                            No permissions linked
                        </p>
                    )}
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="Content Types" />
            <AppLayout title="Content Types">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                    <MetricCard label="Content Types" value={contentTypes.length} icon={List} color="info" />
                    <MetricCard label="Mapped Permissions" value={contentTypes.reduce((sum, ct) => sum + ct.permissions_count, 0)} icon={Shield} color="primary" />
                    <MetricCard label="Modules" value={new Set(contentTypes.map((ct) => ct.app_label)).size} icon={Boxes} color="success" />
                </div>

                <DataTable
                    data={contentTypes}
                    columns={columns}
                    keyExtractor={(row) => row.id}
                    searchPlaceholder="Search content types..."
                    pageSize={10}
                    selectable={false}
                />
            </AppLayout>
        </>
    );
}
