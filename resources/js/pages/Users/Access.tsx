import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Info, Loader2, Save, Settings2, Shield, Users } from 'lucide-react';
import AppLayout from '@/layouts/AppLayout';
import SectionPanel from '@/components/SectionPanel';

type UserAccessPageProps = {
    user: {
        id: number;
        username: string;
        name: string;
        email: string;
        group_ids: number[];
        permission_ids: number[];
        effective_permissions: string[];
    };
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
};

export default function UserAccessPage() {
    const { user, availableGroups, availablePermissions } = usePage<UserAccessPageProps>().props;
    const form = useForm<{
        group_ids: number[];
        permission_ids: number[];
    }>({
        group_ids: user.group_ids,
        permission_ids: user.permission_ids,
    });

    function toggleValue(values: number[], value: number) {
        return values.includes(value)
            ? values.filter((item) => item !== value)
            : [...values, value];
    }

    return (
        <>
            <Head title={`Manage Access: ${user.name}`} />
            <AppLayout title="User Access Assignments">
                <SectionPanel
                    title="Manage User Access"
                    tools={
                        <Link
                            href="/users"
                            className="inline-flex items-center gap-1.5 rounded border border-[var(--color-primary)] px-3 py-1.5 text-sm font-medium text-[var(--color-primary)] hover:bg-blue-50 no-underline"
                        >
                            <ArrowLeft className="size-4" /> Back to users
                        </Link>
                    }
                >
                    <div className="mb-5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                        <p className="mb-1 flex items-center gap-2 text-sm font-semibold text-slate-800">
                            <Settings2 className="size-4" /> {user.name}
                        </p>
                        <p className="m-0 text-sm text-slate-600">
                            @{user.username} · {user.email}
                        </p>
                    </div>

                    <p className="mb-5 flex items-center gap-1.5 text-sm" style={{ color: '#6c757d' }}>
                        <Info className="size-4" />
                        Manage role membership through groups first, then use direct permissions only for intentional overrides.
                    </p>

                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.put(`/users/${user.id}/access`);
                        }}
                    >
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
                            <div className="md:col-span-2">
                                <div className="rounded" style={{ border: '1px solid #e9ecef' }}>
                                    <div className="px-4 py-2.5" style={{ background: '#f8f9fa', borderBottom: '1px solid #e9ecef' }}>
                                        <h5 className="m-0 flex items-center gap-2 text-sm font-semibold">
                                            <Users className="size-4" />
                                            Group Membership
                                        </h5>
                                    </div>
                                    <div className="max-h-[300px] overflow-y-auto p-3">
                                        {availableGroups.map((group) => (
                                            <div key={group.id} className="mb-2">
                                                <input
                                                    type="checkbox"
                                                    id={`group-${group.id}`}
                                                    checked={form.data.group_ids.includes(group.id)}
                                                    onChange={() =>
                                                        form.setData('group_ids', toggleValue(form.data.group_ids, group.id))
                                                    }
                                                    className="accent-[var(--color-primary)]"
                                                />
                                                <label htmlFor={`group-${group.id}`} className="ml-1.5 text-sm select-none">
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
                                        <h5 className="m-0 flex items-center gap-2 text-sm font-semibold">
                                            <Shield className="size-4" />
                                            Direct Permission Overrides
                                        </h5>
                                    </div>
                                    <div className="max-h-[300px] overflow-y-auto p-3">
                                        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                                            {availablePermissions.map((permission) => (
                                                <div key={permission.id}>
                                                    <input
                                                        type="checkbox"
                                                        id={`perm-${permission.id}`}
                                                        checked={form.data.permission_ids.includes(permission.id)}
                                                        onChange={() =>
                                                            form.setData('permission_ids', toggleValue(form.data.permission_ids, permission.id))
                                                        }
                                                        className="accent-[var(--color-primary)]"
                                                    />
                                                    <label htmlFor={`perm-${permission.id}`} className="ml-1.5 text-[13px] select-none">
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

                        <div className="mt-4 flex items-center justify-between">
                            <p className="m-0 flex items-center gap-1 text-[13px]" style={{ color: '#6c757d' }}>
                                <Info className="size-4" />
                                Effective permissions:
                                <strong className="ml-1" style={{ color: '#212529' }}>
                                    {user.effective_permissions.join(', ') || 'None'}
                                </strong>
                            </p>

                            <button
                                type="submit"
                                disabled={form.processing}
                                className="flex items-center gap-1.5 rounded px-4 py-2 text-sm font-semibold text-white disabled:opacity-70"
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
            </AppLayout>
        </>
    );
}
