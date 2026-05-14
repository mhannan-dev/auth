import { Head, useForm, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Tag, Users, Shield, Info, Save, Loader2 } from 'lucide-react';
import AppLayout from '@/layouts/AppLayout';
import DataTable from '@/components/DataTable';
import MetricCard from '@/components/MetricCard';
import SectionPanel from '@/components/SectionPanel';
import type { Column } from '@/components/DataTable';

type GroupRow = {
    id: number;
    name: string;
    users_count: number;
    permissions_count: number;
    users: Array<{
        id: number;
        name: string;
        username: string;
    }>;
    permissions: Array<{
        id: number;
        name: string;
        codename: string;
    }>;
    permission_ids: number[];
};

type GroupsPageProps = {
    groups: GroupRow[];
    availablePermissions: Array<{
        id: number;
        name: string;
        codename: string;
        scope: string;
    }>;
    canManagePermissions: boolean;
};

export default function GroupsIndex() {
    const { groups, availablePermissions, canManagePermissions } =
        usePage<GroupsPageProps>().props;
    const [selectedGroupId, setSelectedGroupId] = useState<number | null>(
        groups[0]?.id ?? null,
    );
    const selectedGroup = groups.find((group) => group.id === selectedGroupId) ?? null;
    const form = useForm<{ permission_ids: number[] }>({
        permission_ids: selectedGroup?.permission_ids ?? [],
    });

    useEffect(() => {
        if (!selectedGroup) {
            return;
        }

        form.setData({
            permission_ids: selectedGroup.permission_ids,
        });
    }, [selectedGroupId]);

    function toggleValue(values: number[], value: number) {
        return values.includes(value)
            ? values.filter((item) => item !== value)
            : [...values, value];
    }

    const columns: Column<GroupRow>[] = [
        {
            header: 'Group',
            accessor: 'name',
            sortable: true,
            cell: (row) => <span className="font-semibold">{row.name}</span>,
        },
        {
            header: 'Members',
            accessor: 'users_count',
            sortable: true,
            cell: (row) => (
                <div>
                    <p className="font-medium m-0 text-sm">{row.users_count}</p>
                    <p className="text-xs m-0 mt-0.5" style={{ color: '#6c757d' }}>
                        {row.users.length > 0
                            ? row.users.map((user) => user.name).join(', ')
                            : 'No assigned users'}
                    </p>
                </div>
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
                                    className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-medium text-sky-700"
                                >
                                    {permission.codename}
                                </span>
                            ))}
                        </div>
                    ) : (
                        <p className="text-xs m-0 mt-0.5" style={{ color: '#6c757d' }}>
                            No granted permissions
                        </p>
                    )}
                </div>
            ),
        },
    ];

    return (
        <>
            <Head title="Groups" />
            <AppLayout title="Groups">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                    <MetricCard label="Groups" value={groups.length} icon={Tag} color="primary" />
                    <MetricCard label="Assigned Members" value={groups.reduce((sum, group) => sum + group.users_count, 0)} icon={Users} color="success" />
                    <MetricCard label="Granted Permissions" value={groups.reduce((sum, group) => sum + group.permissions_count, 0)} icon={Shield} color="warning" />
                </div>

                <DataTable
                    data={groups}
                    columns={columns}
                    keyExtractor={(row) => row.id}
                    searchPlaceholder="Search groups..."
                    pageSize={10}
                    selectable={false}
                />

                {canManagePermissions && selectedGroup ? (
                    <SectionPanel
                        title="Group Permission Matrix"
                        tools={
                            <div style={{ width: '250px' }}>
                                <select
                                    value={selectedGroupId ?? ''}
                                    onChange={(event) =>
                                        setSelectedGroupId(Number(event.target.value))
                                    }
                                    className="border rounded px-2 py-1.5 text-sm outline-none w-full"
                                    style={{ borderColor: '#ced4da' }}
                                >
                                    {groups.map((group) => (
                                        <option key={group.id} value={group.id}>
                                            {group.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        }
                    >
                        <p className="text-sm mb-5 flex items-center gap-1.5" style={{ color: '#6c757d' }}>
                            <Info className="size-4" />
                            Manage reusable group permissions here so most authorization stays role-based. Direct user permissions should remain rare exceptions.
                        </p>

                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                form.put(`/groups/${selectedGroup.id}/permissions`);
                            }}
                        >
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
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
                                            className="text-sm ml-1.5 select-none"
                                        >
                                            <span className="font-medium">{permission.name}</span>
                                            <span className="block text-[11px]" style={{ color: '#6c757d' }}>
                                                {permission.codename} &middot; Scope: {permission.scope}
                                            </span>
                                        </label>
                                    </div>
                                ))}
                            </div>

                            <hr className="my-4" />

                            <div className="flex justify-between items-center">
                                <p className="text-[13px] m-0 flex items-center gap-1" style={{ color: '#6c757d' }}>
                                    <Info className="size-4" />
                                    This updates the reusable permission bundle for
                                    <strong className="ml-1" style={{ color: '#212529' }}>
                                        {selectedGroup.name}
                                    </strong>.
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
                                        <><Save className="size-4" /> Save Group Permissions</>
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
