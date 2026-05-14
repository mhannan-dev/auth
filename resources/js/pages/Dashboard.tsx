import { Head, usePage } from '@inertiajs/react';
import { Users, UserCheck, UserCog, Tag, Shield, List, History } from 'lucide-react';
import MetricCard from '@/components/MetricCard';
import PageIntro from '@/components/PageIntro';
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

    return (
        <>
            <Head title="Dashboard" />
            <AppLayout title="Dashboard">
                <PageIntro
                    eyebrow="Overview"
                    title="Dashboard"
                    description="Review the health of your access-control workspace from one clear summary. The counts below reflect users, ACL entities, and audit coverage in the current system."
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <MetricCard label="Total Users" value={stats.total_users} icon={Users} color="info" />
                    <MetricCard label="Active Users" value={stats.active_users} icon={UserCheck} color="success" />
                    <MetricCard label="Staff Users" value={stats.staff_users} icon={UserCog} color="warning" />
                    <MetricCard label="Groups" value={stats.groups} icon={Tag} color="primary" />
                    <MetricCard label="Permissions" value={stats.permissions} icon={Shield} color="danger" />
                    <MetricCard label="Content Types" value={stats.content_types} icon={List} color="info" />
                    <MetricCard label="Activity Logs" value={stats.activity_logs} icon={History} color="primary" />
                </div>

                <SectionPanel title="About this workspace">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-2">
                            <p className="text-sm leading-relaxed mb-3" style={{ color: 'var(--color-muted-strong)' }}>
                                The interface is organized by operational areas so teams can move
                                from people to groups, permissions, and audit records with less
                                visual noise and more predictable structure.
                            </p>
                        </div>
                        <div className="pl-4 py-3 rounded" style={{
                            background: '#f8f9fa',
                            borderLeft: '3px solid var(--color-primary)',
                        }}>
                            <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--color-muted)' }}>
                                Current Scope
                            </p>
                            <p className="text-sm m-0" style={{ color: 'var(--color-muted-strong)' }}>
                                Auth, audit, and productivity entities are all available through the same navigation shell.
                            </p>
                        </div>
                    </div>
                </SectionPanel>
            </AppLayout>
        </>
    );
}
