import { Head, usePage } from '@inertiajs/react';
import { History, Users, Tag } from 'lucide-react';
import AppLayout from '@/layouts/AppLayout';
import DataTable from '@/components/DataTable';
import MetricCard from '@/components/MetricCard';
import PageIntro from '@/components/PageIntro';
import type { Column } from '@/components/DataTable';
import { formatDateTime } from '@/lib/format';

type ActivityLogRow = {
    id: number;
    action_time: string | null;
    object_id: string | null;
    object_repr: string;
    action_flag: number;
    change_message: string;
    user: {
        id: number;
        name: string;
        username: string;
    } | null;
    content_type: {
        id: number;
        app_label: string;
        model: string;
    } | null;
};

type ActivityLogsPageProps = {
    activityLogs: ActivityLogRow[];
};

function actionBadge(actionFlag: number) {
    if (actionFlag === 1) return { label: 'Create', color: '#155724', bg: '#d4edda' };
    if (actionFlag === 2) return { label: 'Update', color: '#004085', bg: '#cce5ff' };
    if (actionFlag === 3) return { label: 'Delete', color: '#721c24', bg: '#f8d7da' };
    return { label: `Action ${actionFlag}`, color: '#6c757d', bg: '#e2e3e5' };
}

export default function ActivityLogsIndex() {
    const { activityLogs } = usePage<ActivityLogsPageProps>().props;

    const columns: Column<ActivityLogRow>[] = [
        {
            header: 'When',
            accessor: 'action_time',
            sortable: true,
            cell: (row) => (
                <span className="text-[13px]" style={{ color: '#495057' }}>
                    {formatDateTime(row.action_time)}
                </span>
            ),
        },
        {
            header: 'Actor',
            accessor: (row) => row.user?.name ?? '',
            cell: (row) => (
                <div>
                    <p className="font-medium m-0 text-sm">{row.user?.name ?? 'System'}</p>
                    <p className="text-xs m-0 mt-0.5" style={{ color: '#6c757d' }}>
                        {row.user ? `@${row.user.username}` : 'No linked user'}
                    </p>
                </div>
            ),
        },
        {
            header: 'Target',
            accessor: 'object_repr',
            sortable: true,
            cell: (row) => (
                <div>
                    <p className="font-medium m-0 text-sm">{row.object_repr}</p>
                    <p className="text-xs m-0 mt-0.5" style={{ color: '#6c757d' }}>
                        {row.content_type
                            ? `${row.content_type.app_label}.${row.content_type.model}`
                            : 'No content type'}
                    </p>
                </div>
            ),
        },
        {
            header: 'Action',
            accessor: 'action_flag',
            sortable: true,
            cell: (row) => {
                const badge = actionBadge(row.action_flag);
                return (
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold"
                        style={{ background: badge.bg, color: badge.color }}>
                        {badge.label}
                    </span>
                );
            },
        },
        {
            header: 'Details',
            accessor: (row) => row.change_message ?? '',
            cell: (row) => (
                <span className="text-[13px]" style={{ color: '#6c757d' }}>
                    {row.change_message || 'No change message recorded'}
                </span>
            ),
        },
    ];

    return (
        <>
            <Head title="Activity Logs" />
            <AppLayout title="Activity Logs">
                <PageIntro
                    eyebrow="Audit"
                    title="Operational History"
                    description="Follow changes through a more readable audit stream. Actors, targets, content types, and change details are arranged for easier review during investigations and handoffs."
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                    <MetricCard label="Log Entries" value={activityLogs.length} icon={History} color="info" />
                    <MetricCard label="Unique Actors" value={new Set(activityLogs.map((e) => e.user?.username).filter(Boolean)).size} icon={Users} color="primary" />
                    <MetricCard label="Action Types" value={new Set(activityLogs.map((e) => e.action_flag)).size} icon={Tag} color="warning" />
                </div>

                <DataTable
                    data={activityLogs}
                    columns={columns}
                    keyExtractor={(row) => row.id}
                    searchPlaceholder="Search activity logs..."
                    pageSize={10}
                    selectable={false}
                />
            </AppLayout>
        </>
    );
}
