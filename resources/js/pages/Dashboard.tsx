import { Head, usePage } from '@inertiajs/react';
import {
    Activity,
    History,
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
        total_users: number;
        active_users: number;
        staff_users: number;
        groups: number;
        permissions: number;
        content_types: number;
        activity_logs: number;
    };
};

export default function Dashboard() {
    const { stats } = usePage<DashboardPageProps>().props;
    const activeRate =
        stats.total_users > 0
            ? Math.round((stats.active_users / stats.total_users) * 100)
            : 0;
    const staffRate =
        stats.total_users > 0
            ? Math.round((stats.staff_users / stats.total_users) * 100)
            : 0;
    const permissionsPerGroup =
        stats.groups > 0 ? (stats.permissions / stats.groups).toFixed(1) : '0.0';
    const managementItems = [
        {
            label: 'Identity',
            value: stats.total_users + stats.staff_users,
            accent: 'var(--color-primary)',
        },
        {
            label: 'Access Control',
            value: stats.groups + stats.permissions,
            accent: '#28a745',
        },
        {
            label: 'Content Mapping',
            value: stats.content_types,
            accent: '#17a2b8',
        },
        {
            label: 'Audit Trail',
            value: stats.activity_logs,
            accent: '#ffc107',
        },
    ];
    const inventoryPeak = Math.max(...managementItems.map((item) => item.value), 1);
    const chartSeries = [
        {
            label: 'Users',
            value: stats.total_users,
            accent: '#38bdf8',
        },
        {
            label: 'Groups',
            value: stats.groups,
            accent: '#6366f1',
        },
        {
            label: 'Permissions',
            value: stats.permissions,
            accent: '#f97316',
        },
        {
            label: 'Content Types',
            value: stats.content_types,
            accent: '#10b981',
        },
        {
            label: 'Activity Logs',
            value: stats.activity_logs,
            accent: '#facc15',
        },
    ];
    const chartMax = Math.max(...chartSeries.map((item) => item.value), 1);

    return (
        <>
            <Head title="Dashboard" />
            <AppLayout title="Dashboard">
                <section className="mb-6 overflow-hidden rounded-3xl bg-slate-900 text-white shadow-xl shadow-slate-900/10">
                    <div className="grid gap-6 px-6 py-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(260px,1fr)] lg:px-8">
                        <div>
                            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-slate-200">
                                <Activity className="size-3.5" />
                                Live overview
                            </div>
                            <h2 className="max-w-2xl text-2xl font-semibold leading-tight text-white sm:text-3xl">
                                Monitor users, access rules, and audit activity from one place.
                            </h2>
                            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
                                This snapshot highlights the health of your admin workspace so you
                                can quickly see whether identities, permissions, and logs are in
                                sync.
                            </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4">
                                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                                    Active user rate
                                </p>
                                <p className="mt-2 text-3xl font-semibold text-white">{activeRate}%</p>
                                <p className="mt-1 text-xs text-slate-300">
                                    {stats.active_users} of {stats.total_users} users are active
                                </p>
                            </div>
                            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4">
                                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                                    Staff coverage
                                </p>
                                <p className="mt-2 text-3xl font-semibold text-white">{staffRate}%</p>
                                <p className="mt-1 text-xs text-slate-300">
                                    {stats.staff_users} staff accounts available
                                </p>
                            </div>
                            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4">
                                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                                    Permission density
                                </p>
                                <p className="mt-2 text-3xl font-semibold text-white">
                                    {permissionsPerGroup}
                                </p>
                                <p className="mt-1 text-xs text-slate-300">
                                    Average permissions per group
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <MetricCard label="Total Users" value={stats.total_users} icon={Users} color="info" />
                    <MetricCard label="Active Users" value={stats.active_users} icon={UserCheck} color="success" />
                    <MetricCard label="Staff Users" value={stats.staff_users} icon={UserCog} color="warning" />
                    <MetricCard label="Groups" value={stats.groups} icon={Tag} color="primary" />
                    <MetricCard label="Permissions" value={stats.permissions} icon={Shield} color="danger" />
                    <MetricCard label="Content Types" value={stats.content_types} icon={List} color="info" />
                    <MetricCard label="Activity Logs" value={stats.activity_logs} icon={History} color="primary" />
                </div>

                <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)]">
                    <SectionPanel title="System Snapshot">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                                    User base
                                </p>
                                <p className="mt-2 text-lg font-semibold text-slate-800">
                                    {stats.total_users} registered users
                                </p>
                                <p className="mt-1 text-sm text-slate-600">
                                    {stats.active_users} currently active with {stats.staff_users} staff accounts.
                                </p>
                            </div>
                            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                                    Authorization
                                </p>
                                <p className="mt-2 text-lg font-semibold text-slate-800">
                                    {stats.groups} groups and {stats.permissions} permissions
                                </p>
                                <p className="mt-1 text-sm text-slate-600">
                                    Access policies are distributed across grouped and direct rules.
                                </p>
                            </div>
                            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                                    Governance
                                </p>
                                <p className="mt-2 text-lg font-semibold text-slate-800">
                                    {stats.content_types} models tracked
                                </p>
                                <p className="mt-1 text-sm text-slate-600">
                                    {stats.activity_logs} audit events are available for review.
                                </p>
                            </div>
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
                                            {item.value}
                                        </p>
                                    </div>
                                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                        <div
                                            className="h-full rounded-full"
                                            style={{
                                                width: `${Math.max(
                                                    8,
                                                    Math.round((item.value / inventoryPeak) * 100),
                                                )}%`,
                                                background: item.accent,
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
                                            Math.round((item.value / chartMax) * 180),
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
                                                    opacity="0.92"
                                                />
                                                <text
                                                    x={x + barWidth / 2}
                                                    y={y - 10}
                                                    textAnchor="middle"
                                                    fontSize="12"
                                                    fontWeight="600"
                                                    fill="#334155"
                                                >
                                                    {item.value}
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
                                                {Math.round((item.value / chartMax) * 100)}% of peak volume
                                            </p>
                                        </div>
                                    </div>
                                    <p className="m-0 text-sm font-semibold text-slate-900">
                                        {item.value}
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
