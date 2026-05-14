import { Head, usePage } from '@inertiajs/react';
import {
    History,
    Lock,
    List,
    Shield,
    Tag,
    UserCheck,
    UserCog,
    Users,
} from 'lucide-react';
import MetricCard from '@/components/MetricCard';
import SectionPanel from '@/components/SectionPanel';
import AppLayout from '@/layouts/AppLayout';

type DashboardPageProps = {
    stats: {
        total_users: number | null;
        active_users: number | null;
        staff_users: number | null;
        groups: number | null;
        permissions: number | null;
        content_types: number | null;
        activity_logs: number | null;
    };
    visibility: {
        users: boolean;
        groups: boolean;
        permissions: boolean;
        contentTypes: boolean;
        activityLogs: boolean;
    };
};

export default function Dashboard() {
    const { stats, visibility } = usePage<DashboardPageProps>().props;
    const totalUsers = stats.total_users ?? 0;
    const activeUsers = stats.active_users ?? 0;
    const staffUsers = stats.staff_users ?? 0;
    const groups = stats.groups ?? 0;
    const permissions = stats.permissions ?? 0;
    const contentTypes = stats.content_types ?? 0;
    const activityLogs = stats.activity_logs ?? 0;
    const activeRate =
        visibility.users && totalUsers > 0
            ? Math.round((activeUsers / totalUsers) * 100)
            : 0;
    const staffRate =
        visibility.users && totalUsers > 0
            ? Math.round((staffUsers / totalUsers) * 100)
            : 0;
    const permissionsPerGroup =
        visibility.groups && visibility.permissions && groups > 0 ? (permissions / groups).toFixed(1) : '0.0';
    const managementItems = [
        {
            label: 'Identity',
            value: visibility.users ? totalUsers + staffUsers : null,
            accent: 'var(--color-primary)',
        },
        {
            label: 'Access Control',
            value: visibility.groups || visibility.permissions ? groups + permissions : null,
            accent: '#28a745',
        },
        {
            label: 'Content Mapping',
            value: visibility.contentTypes ? contentTypes : null,
            accent: '#17a2b8',
        },
        {
            label: 'Audit Trail',
            value: visibility.activityLogs ? activityLogs : null,
            accent: '#ffc107',
        },
    ];
    const inventoryPeak = Math.max(...managementItems.map((item) => item.value ?? 0), 1);
    const chartSeries = [
        {
            label: 'Users',
            value: visibility.users ? totalUsers : null,
            accent: '#38bdf8',
        },
        {
            label: 'Groups',
            value: visibility.groups ? groups : null,
            accent: '#6366f1',
        },
        {
            label: 'Permissions',
            value: visibility.permissions ? permissions : null,
            accent: '#f97316',
        },
        {
            label: 'Content Types',
            value: visibility.contentTypes ? contentTypes : null,
            accent: '#10b981',
        },
        {
            label: 'Activity Logs',
            value: visibility.activityLogs ? activityLogs : null,
            accent: '#facc15',
        },
    ];
    const chartMax = Math.max(...chartSeries.map((item) => item.value ?? 0), 1);

    function renderRestrictedCard(title: string, message: string) {
        return (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                    {title}
                </p>
                <div className="mt-3 flex items-start gap-3 text-slate-600">
                    <Lock className="mt-0.5 size-4 shrink-0" />
                    <p className="m-0 text-sm leading-6">{message}</p>
                </div>
            </div>
        );
    }

    return (
        <>
            <Head title="Dashboard" />
            <AppLayout title="Dashboard">
                <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <MetricCard label="Total Users" value={visibility.users ? totalUsers : 'Restricted'} hint={visibility.users ? undefined : 'Requires user management permission'} icon={Users} color="info" />
                    <MetricCard label="Active Users" value={visibility.users ? activeUsers : 'Restricted'} hint={visibility.users ? undefined : 'Requires user management permission'} icon={UserCheck} color="success" />
                    <MetricCard label="Staff Users" value={visibility.users ? staffUsers : 'Restricted'} hint={visibility.users ? undefined : 'Requires user management permission'} icon={UserCog} color="warning" />
                    <MetricCard label="Groups" value={visibility.groups ? groups : 'Restricted'} hint={visibility.groups ? undefined : 'Requires group management permission'} icon={Tag} color="primary" />
                    <MetricCard label="Permissions" value={visibility.permissions ? permissions : 'Restricted'} hint={visibility.permissions ? undefined : 'Requires permission management permission'} icon={Shield} color="danger" />
                    <MetricCard label="Content Types" value={visibility.contentTypes ? contentTypes : 'Restricted'} hint={visibility.contentTypes ? undefined : 'Requires permission management permission'} icon={List} color="info" />
                    <MetricCard label="Activity Logs" value={visibility.activityLogs ? activityLogs : 'Restricted'} hint={visibility.activityLogs ? undefined : 'Requires activity log permission'} icon={History} color="primary" />
                </div>

                <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)]">
                    <SectionPanel title="System Snapshot">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            {visibility.users ? (
                                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                                        User base
                                    </p>
                                    <p className="mt-2 text-lg font-semibold text-slate-800">
                                        {totalUsers} registered users
                                    </p>
                                    <p className="mt-1 text-sm text-slate-600">
                                        {activeUsers} currently active with {staffUsers} staff accounts.
                                    </p>
                                </div>
                            ) : renderRestrictedCard('User base', 'User counts are hidden because your role does not include user management access.')}
                            {visibility.groups || visibility.permissions ? (
                                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                                        Authorization
                                    </p>
                                    <p className="mt-2 text-lg font-semibold text-slate-800">
                                        {groups} groups and {permissions} permissions
                                    </p>
                                    <p className="mt-1 text-sm text-slate-600">
                                        Access policies are distributed across grouped and direct rules.
                                    </p>
                                </div>
                            ) : renderRestrictedCard('Authorization', 'Group and permission totals are restricted until the necessary access control permissions are granted.')}
                            {visibility.contentTypes || visibility.activityLogs ? (
                                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                                        Governance
                                    </p>
                                    <p className="mt-2 text-lg font-semibold text-slate-800">
                                        {contentTypes} models tracked
                                    </p>
                                    <p className="mt-1 text-sm text-slate-600">
                                        {activityLogs} audit events are available for review.
                                    </p>
                                </div>
                            ) : renderRestrictedCard('Governance', 'Content mapping and audit data are hidden because your account does not include governance visibility.')}
                        </div>
                    </SectionPanel>

                    <SectionPanel title="Inventory Breakdown">
                        <div className="space-y-4">
                            {managementItems.map((item) => (
                                <div key={item.label}>
                                    <div className="mb-1.5 flex items-center justify-between gap-3">
                                        <p className="m-0 text-sm font-medium text-slate-700">
                                            {item.label}
                                        </p>
                                        <p className="m-0 text-sm font-semibold text-slate-900">
                                            {item.value ?? 'Restricted'}
                                        </p>
                                    </div>
                                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                        <div
                                            className="h-full rounded-full"
                                            style={{
                                                width: `${Math.max(
                                                    8,
                                                    Math.round(((item.value ?? 0) / inventoryPeak) * 100),
                                                )}%`,
                                                background: item.accent,
                                                opacity: item.value === null ? 0.35 : 1,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </SectionPanel>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
                    <SectionPanel title="Access Distribution Chart">
                        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-4">
                            <div className="mb-4 flex items-end justify-between gap-4">
                                <div>
                                    <p className="m-0 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                                        Resource comparison
                                    </p>
                                    <p className="mt-1 text-sm text-slate-600">
                                        Relative volume across users, access objects, and audit records.
                                    </p>
                                </div>
                                <p className="m-0 text-xs text-slate-500">
                                    Max value: <span className="font-semibold text-slate-700">{chartMax}</span>
                                </p>
                            </div>

                            <div className="h-72">
                                {chartSeries.some((item) => item.value !== null) ? (
                                <svg viewBox="0 0 520 280" className="h-full w-full" role="img" aria-label="Dashboard resource chart">
                                    <line x1="48" y1="20" x2="48" y2="232" stroke="#cbd5e1" strokeWidth="1.5" />
                                    <line x1="48" y1="232" x2="500" y2="232" stroke="#cbd5e1" strokeWidth="1.5" />

                                    {[0, 1, 2, 3].map((step) => {
                                        const y = 232 - step * 53;
                                        const label = Math.round((chartMax / 4) * step);

                                        return (
                                            <g key={step}>
                                                <line
                                                    x1="48"
                                                    y1={y}
                                                    x2="500"
                                                    y2={y}
                                                    stroke="#e2e8f0"
                                                    strokeDasharray="4 6"
                                                />
                                                <text
                                                    x="36"
                                                    y={y + 4}
                                                    textAnchor="end"
                                                    fontSize="11"
                                                    fill="#64748b"
                                                >
                                                    {label}
                                                </text>
                                            </g>
                                        );
                                    })}

                                    {chartSeries.map((item, index) => {
                                        const barWidth = 56;
                                        const gap = 28;
                                        const x = 74 + index * (barWidth + gap);
                                        const barHeight = Math.max(
                                            16,
                                            Math.round(((item.value ?? 0) / chartMax) * 180),
                                        );
                                        const y = 232 - barHeight;

                                        return (
                                            <g key={item.label}>
                                                <rect
                                                    x={x}
                                                    y={y}
                                                    width={barWidth}
                                                    height={barHeight}
                                                    rx="16"
                                                    fill={item.accent}
                                                    opacity={item.value === null ? '0.28' : '0.92'}
                                                />
                                                <text
                                                    x={x + barWidth / 2}
                                                    y={y - 10}
                                                    textAnchor="middle"
                                                    fontSize="12"
                                                    fontWeight="600"
                                                    fill="#334155"
                                                >
                                                    {item.value ?? 'Locked'}
                                                </text>
                                                <text
                                                    x={x + barWidth / 2}
                                                    y="254"
                                                    textAnchor="middle"
                                                    fontSize="11"
                                                    fill="#64748b"
                                                >
                                                    {item.label}
                                                </text>
                                            </g>
                                        );
                                    })}
                                </svg>
                                ) : (
                                    <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white text-center">
                                        <div className="max-w-sm px-6">
                                            <Lock className="mx-auto size-5 text-slate-400" />
                                            <p className="mt-3 text-sm font-medium text-slate-700">No chart data available</p>
                                            <p className="mt-1 text-sm text-slate-500">
                                                This comparison view will populate when your account has access to dashboard data sources.
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </SectionPanel>

                    <SectionPanel title="Chart Notes">
                        <div className="space-y-4">
                            {chartSeries.map((item) => (
                                <div
                                    key={item.label}
                                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                                >
                                    <div className="flex items-center gap-3">
                                        <span
                                            className="h-3 w-3 rounded-full"
                                            style={{ backgroundColor: item.accent }}
                                        />
                                        <div>
                                            <p className="m-0 text-sm font-medium text-slate-800">
                                                {item.label}
                                            </p>
                                            <p className="m-0 text-xs text-slate-500">
                                                {item.value === null
                                                    ? 'Restricted by your current permissions'
                                                    : `${Math.round((item.value / chartMax) * 100)}% of peak volume`}
                                            </p>
                                        </div>
                                    </div>
                                    <p className="m-0 text-sm font-semibold text-slate-900">
                                        {item.value ?? 'Restricted'}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </SectionPanel>
                </div>
            </AppLayout>
        </>
    );
}
