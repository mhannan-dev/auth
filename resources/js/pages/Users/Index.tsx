import { Head, useForm, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Users, UserCog, Crown, Shield, Save, Loader2, Info } from 'lucide-react';
import MetricCard from '@/components/MetricCard';
import PageIntro from '@/components/PageIntro';
import SectionPanel from '@/components/SectionPanel';
import AppLayout from '@/layouts/AppLayout';
import { formatDateTime } from '@/lib/format';

type UserRow = {
    id: number;
    username: string;
    name: string;
    email: string;
    is_active: boolean;
    is_staff: boolean;
    is_superuser: boolean;
    last_login: string | null;
    date_joined: string | null;
    groups: string[];
    permissions: Array<{
        id: number;
        name: string;
        codename: string;
    }>;
    group_ids: number[];
    permission_ids: number[];
    effective_permissions: string[];
};

type UsersPageProps = {
    users: UserRow[];
    availableGroups: Array<{
        id: number;
        name: string;
    }>;
    availablePermissions: Array<{
        id: number;
        name: string;
        codename: string;
        scope: string;
    }>;
    canManageAssignments: boolean;
};

export default function UsersIndex() {
    const { users, availableGroups, availablePermissions, canManageAssignments } =
        usePage<UsersPageProps>().props;
    const [selectedUserId, setSelectedUserId] = useState<number | null>(
        users[0]?.id ?? null,
    );
    const selectedUser = users.find((user) => user.id === selectedUserId) ?? null;
    const form = useForm<{
        group_ids: number[];
        permission_ids: number[];
    }>({
        group_ids: selectedUser?.group_ids ?? [],
        permission_ids: selectedUser?.permission_ids ?? [],
    });

    useEffect(() => {
        if (!selectedUser) {
            return;
        }

        form.setData({
            group_ids: selectedUser.group_ids,
            permission_ids: selectedUser.permission_ids,
        });
    }, [selectedUserId]);

    function toggleValue(values: number[], value: number) {
        return values.includes(value)
            ? values.filter((item) => item !== value)
            : [...values, value];
    }

    function getRoleBadge(user: UserRow) {
        if (user.is_superuser) {
            return { label: 'Administrator', color: '#dc3545', bg: '#f8d7da' };
        }
        if (user.is_staff) {
            return { label: 'Staff', color: '#856404', bg: '#fff3cd' };
        }
        return { label: 'Member', color: '#155724', bg: '#d4edda' };
    }

    return (
        <>
            <Head title="Users" />
            <AppLayout title="Users">
                <PageIntro
                    eyebrow="Access Control"
                    title="User Directory"
                    description="Review account status, role posture, and relationship context from one place. Group membership and direct permissions are displayed side by side for faster access reviews, with direct assignment tools available for administrators."
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                    <MetricCard label="Total Users" value={users.length} icon={Users} color="info" />
                    <MetricCard label="Staff Accounts" value={users.filter((user) => user.is_staff).length} icon={UserCog} color="warning" />
                    <MetricCard label="Superusers" value={users.filter((user) => user.is_superuser).length} icon={Crown} color="danger" />
                </div>

                <SectionPanel title="All Users">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse" style={{ marginBottom: 0 }}>
                            <thead>
                                <tr>
                                    <th className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-left"
                                        style={{ borderBottom: '2px solid #dee2e6', color: '#6c757d', background: '#f4f6f9' }}>User</th>
                                    <th className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-left"
                                        style={{ borderBottom: '2px solid #dee2e6', color: '#6c757d', background: '#f4f6f9' }}>Contact</th>
                                    <th className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-left"
                                        style={{ borderBottom: '2px solid #dee2e6', color: '#6c757d', background: '#f4f6f9' }}>Status</th>
                                    <th className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-left"
                                        style={{ borderBottom: '2px solid #dee2e6', color: '#6c757d', background: '#f4f6f9' }}>Role</th>
                                    <th className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-left"
                                        style={{ borderBottom: '2px solid #dee2e6', color: '#6c757d', background: '#f4f6f9' }}>Relationships</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((user) => {
                                    const role = getRoleBadge(user);
                                    return (
                                        <tr key={user.id}>
                                            <td className="px-3 py-2.5 align-middle"
                                                style={{ borderTop: '1px solid #e9ecef' }}>
                                                <p className="font-semibold m-0 text-sm">{user.name}</p>
                                                <p className="text-xs m-0 mt-0.5" style={{ color: '#6c757d' }}>@{user.username}</p>
                                            </td>
                                            <td className="px-3 py-2.5 align-middle"
                                                style={{ borderTop: '1px solid #e9ecef' }}>
                                                <p className="m-0 text-sm">{user.email}</p>
                                                <p className="text-xs m-0 mt-0.5" style={{ color: '#6c757d' }}>
                                                    Last login: {formatDateTime(user.last_login)}
                                                </p>
                                            </td>
                                            <td className="px-3 py-2.5 align-middle"
                                                style={{ borderTop: '1px solid #e9ecef' }}>
                                                <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold"
                                                    style={{
                                                        background: user.is_active ? '#d4edda' : '#f8d7da',
                                                        color: user.is_active ? '#155724' : '#721c24',
                                                    }}>
                                                    {user.is_active ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td className="px-3 py-2.5 align-middle"
                                                style={{ borderTop: '1px solid #e9ecef' }}>
                                                <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold"
                                                    style={{ background: role.bg, color: role.color }}>
                                                    {role.label}
                                                </span>
                                            </td>
                                            <td className="px-3 py-2.5 align-middle"
                                                style={{ borderTop: '1px solid #e9ecef' }}>
                                                <div className="mb-1.5">
                                                    <p className="text-[11px] font-semibold uppercase tracking-wider m-0 mb-0.5" style={{ color: '#6c757d' }}>
                                                        Groups
                                                    </p>
                                                    <p className="text-xs m-0" style={{ color: '#495057' }}>
                                                        {user.groups.length > 0 ? user.groups.join(', ') : 'No group assignments'}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-[11px] font-semibold uppercase tracking-wider m-0 mb-0.5" style={{ color: '#6c757d' }}>
                                                        Direct Permissions
                                                    </p>
                                                    <p className="text-xs m-0" style={{ color: '#495057' }}>
                                                        {user.permissions.length > 0
                                                            ? user.permissions.map((p) => p.codename).join(', ')
                                                            : 'No direct permissions'}
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </SectionPanel>

                {canManageAssignments && selectedUser ? (
                    <SectionPanel
                        title="User Access Assignments"
                        tools={
                            <div style={{ width: '250px' }}>
                                <select
                                    value={selectedUserId ?? ''}
                                    onChange={(event) =>
                                        setSelectedUserId(Number(event.target.value))
                                    }
                                    className="border rounded px-2 py-1.5 text-sm outline-none w-full"
                                    style={{ borderColor: '#ced4da' }}
                                >
                                    {users.map((user) => (
                                        <option key={user.id} value={user.id}>
                                            {user.name} (@{user.username})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        }
                    >
                        <p className="text-sm mb-5 flex items-center gap-1.5" style={{ color: '#6c757d' }}>
                            <Info className="size-4" />
                            Manage role membership through groups first, then use direct
                            permissions only for intentional overrides.
                        </p>

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                form.put(`/users/${selectedUser.id}/access`);
                            }}
                        >
                            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                                <div className="md:col-span-2">
                                    <div className="rounded" style={{ border: '1px solid #e9ecef' }}>
                                        <div className="px-4 py-2.5" style={{ background: '#f8f9fa', borderBottom: '1px solid #e9ecef' }}>
                                            <h5 className="text-sm font-semibold m-0 flex items-center gap-2">
                                                <Users className="size-4" />
                                                Group Membership
                                            </h5>
                                        </div>
                                        <div className="p-3 max-h-[300px] overflow-y-auto">
                                            {availableGroups.map((group) => (
                                                <div key={group.id} className="mb-2">
                                                    <input
                                                        type="checkbox"
                                                        id={`group-${group.id}`}
                                                        checked={form.data.group_ids.includes(group.id)}
                                                        onChange={() =>
                                                            form.setData(
                                                                'group_ids',
                                                                toggleValue(form.data.group_ids, group.id),
                                                            )
                                                        }
                                                        className="accent-[var(--color-primary)]"
                                                    />
                                                    <label
                                                        htmlFor={`group-${group.id}`}
                                                        className="text-sm ml-1.5 select-none"
                                                    >
                                                        {group.name}
                                                    </label>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="md:col-span-3">
                                    <div className="rounded" style={{ border: '1px solid #e9ecef' }}>
                                        <div className="px-4 py-2.5" style={{ background: '#f8f9fa', borderBottom: '1px solid #e9ecef' }}>
                                            <h5 className="text-sm font-semibold m-0 flex items-center gap-2">
                                                <Shield className="size-4" />
                                                Direct Permission Overrides
                                            </h5>
                                        </div>
                                        <div className="p-3 max-h-[300px] overflow-y-auto">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                {availablePermissions.map((permission) => (
                                                    <div key={permission.id}>
                                                        <input
                                                            type="checkbox"
                                                            id={`perm-${permission.id}`}
                                                            checked={form.data.permission_ids.includes(permission.id)}
                                                            onChange={() =>
                                                                form.setData(
                                                                    'permission_ids',
                                                                    toggleValue(form.data.permission_ids, permission.id),
                                                                )
                                                            }
                                                            className="accent-[var(--color-primary)]"
                                                        />
                                                        <label
                                                            htmlFor={`perm-${permission.id}`}
                                                            className="text-[13px] ml-1.5 select-none"
                                                        >
                                                            {permission.name}
                                                            <span className="block text-[11px]" style={{ color: '#6c757d' }}>
                                                                {permission.codename}
                                                            </span>
                                                        </label>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-between items-center mt-4">
                                <p className="text-[13px] m-0 flex items-center gap-1" style={{ color: '#6c757d' }}>
                                    <Info className="size-4" />
                                    Effective permissions:
                                    <strong className="ml-1" style={{ color: '#212529' }}>
                                        {selectedUser.effective_permissions.join(', ') || 'None'}
                                    </strong>
                                </p>

                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white border-none rounded cursor-pointer disabled:opacity-70"
                                    style={{ background: 'var(--color-primary)' }}
                                >
                                    {form.processing ? (
                                        <><Loader2 className="size-4 animate-spin" /> Saving...</>
                                    ) : (
                                        <><Save className="size-4" /> Save User Access</>
                                    )}
                                </button>
                            </div>
                        </form>
                    </SectionPanel>
                ) : null}
            </AppLayout>
        </>
    );
}
