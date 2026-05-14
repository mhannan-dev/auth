import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Plus, Settings2, Trash2 } from 'lucide-react';
import { useState } from 'react';
import ConfirmDeleteModal from '@/components/ConfirmDeleteModal';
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
};

type UsersPageProps = {
    users: UserRow[];
    canManageAssignments: boolean;
    currentUserId: number | null;
};

export default function UsersIndex() {
    const { users, canManageAssignments, currentUserId } = usePage<UsersPageProps>().props;
    const destroyForm = useForm({});
    const [userPendingDelete, setUserPendingDelete] = useState<UserRow | null>(null);

    function getRoleBadge(user: UserRow) {
        if (user.is_superuser) {
            return { label: 'Administrator', color: '#dc3545', bg: '#f8d7da' };
        }
        if (user.is_staff) {
            return { label: 'Staff', color: '#856404', bg: '#fff3cd' };
        }
        return { label: 'Member', color: '#155724', bg: '#d4edda' };
    }

    function renderBadges(values: string[], emptyLabel: string, tone: 'sky' | 'emerald') {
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

    return (
        <>
            <Head title="Users" />
            <AppLayout title="Users">
                <div className="mb-4 flex justify-end">
                    <Link
                        href="/users/create"
                        className="inline-flex items-center gap-1.5 rounded bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 no-underline"
                    >
                        <Plus className="size-4" /> Add User
                    </Link>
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
                                    <th className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-left"
                                        style={{ borderBottom: '2px solid #dee2e6', color: '#6c757d', background: '#f4f6f9' }}>Actions</th>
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
                                                    {renderBadges(user.groups, 'No group assignments', 'sky')}
                                                </div>
                                                <div>
                                                    <p className="text-[11px] font-semibold uppercase tracking-wider m-0 mb-0.5" style={{ color: '#6c757d' }}>
                                                        Direct Permissions
                                                    </p>
                                                    {renderBadges(
                                                        user.permissions.map((p) => p.codename),
                                                        'No direct permissions',
                                                        'emerald',
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-3 py-2.5 align-middle"
                                                style={{ borderTop: '1px solid #e9ecef' }}>
                                                {canManageAssignments ? (
                                                    <div className="flex flex-wrap gap-2">
                                                        <Link
                                                            href={`/users/${user.id}/access`}
                                                            className="inline-flex items-center gap-1.5 rounded border border-[var(--color-primary)] px-3 py-1.5 text-xs font-medium text-[var(--color-primary)] hover:bg-blue-50 no-underline"
                                                        >
                                                            <Settings2 className="size-3.5" /> Manage Access
                                                        </Link>
                                                        {currentUserId !== user.id ? (
                                                            <button
                                                                type="button"
                                                                onClick={() => setUserPendingDelete(user)}
                                                                className="inline-flex items-center gap-1.5 rounded border border-[var(--color-danger)] px-3 py-1.5 text-xs font-medium text-[var(--color-danger)] hover:bg-red-50"
                                                            >
                                                                <Trash2 className="size-3.5" /> Delete
                                                            </button>
                                                        ) : null}
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-slate-400">No actions</span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </SectionPanel>

                <ConfirmDeleteModal
                    open={userPendingDelete !== null}
                    title="Delete user?"
                    message={
                        userPendingDelete
                            ? `This will permanently delete "${userPendingDelete.name}" and remove their direct assignments and activity logs. This action cannot be undone.`
                            : ''
                    }
                    confirmLabel="Delete User"
                    processing={destroyForm.processing}
                    onClose={() => setUserPendingDelete(null)}
                    onConfirm={() => {
                        if (!userPendingDelete) {
                            return;
                        }

                        destroyForm.delete(`/users/${userPendingDelete.id}`, {
                            onSuccess: () => setUserPendingDelete(null),
                            onError: () => setUserPendingDelete(null),
                        });
                    }}
                />
            </AppLayout>
        </>
    );
}
