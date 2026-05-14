import { Head, Link, useForm, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import { Save, ArrowLeft } from 'lucide-react';
import type { AccountTypeRecord } from '@domains/accounting/types';

type Props = {
    accountType: AccountTypeRecord;
    availableParents: AccountTypeRecord[];
};

export default function AccountTypeEditPage() {
    const { accountType, availableParents } = usePage<Props>().props;
    const { data, setData, put, processing, errors } = useForm({
        parent_id: accountType.parent_id || '',
        name: accountType.name,
        code: accountType.code,
        description: accountType.description || '',
        normal_balance: accountType.normal_balance,
        is_active: accountType.is_active,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/account-types/${accountType.id}`);
    };

    return (
        <>
            <Head title={`Edit ${accountType.name}`} />
            <AppLayout title={`Edit Account Type: ${accountType.name}`}>
                <div className="mb-4">
                    <Link href="/account-types" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 no-underline">
                        <ArrowLeft className="size-4" /> Back to List
                    </Link>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
                    {accountType.is_default && (
                        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                            <p className="font-bold">System Default Account Type</p>
                            <p>Critical fields like <strong>Code</strong> and <strong>Normal Balance</strong> cannot be changed for system-defined categories to maintain accounting integrity.</p>
                        </div>
                    )}
                    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
                        <div className="space-y-1">
                            <label htmlFor="parent_id" className="text-sm font-medium text-slate-700">Parent Type (Optional)</label>
                            <select
                                id="parent_id"
                                value={data.parent_id}
                                disabled={accountType.is_default}
                                onChange={e => setData('parent_id', e.target.value)}
                                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-slate-50 disabled:text-slate-500"
                            >
                                <option value="">Root / No Parent</option>
                                {availableParents.map(parent => (
                                    <option key={parent.id} value={parent.id ?? ''}>
                                        {parent.name} ({parent.code})
                                    </option>
                                ))}
                            </select>
                            {errors.parent_id && <p className="text-xs text-red-500">{errors.parent_id}</p>}
                        </div>

                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <div className="space-y-1">
                                <label htmlFor="name" className="text-sm font-medium text-slate-700">Name</label>
                                <input
                                    id="name"
                                    type="text"
                                    value={data.name}
                                    onChange={e => setData('name', e.target.value)}
                                    className={`w-full rounded-md border ${errors.name ? 'border-red-300' : 'border-slate-300'} px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500`}
                                />
                                {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
                            </div>

                            <div className="space-y-1">
                                <label htmlFor="code" className="text-sm font-medium text-slate-700">Code</label>
                                <input
                                    id="code"
                                    type="text"
                                    value={data.code}
                                    disabled={accountType.is_default}
                                    onChange={e => setData('code', e.target.value.toUpperCase())}
                                    className={`w-full rounded-md border ${errors.code ? 'border-red-300' : 'border-slate-300'} px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-slate-50 disabled:text-slate-500`}
                                />
                                {errors.code && <p className="text-xs text-red-500">{errors.code}</p>}
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label htmlFor="description" className="text-sm font-medium text-slate-700">Description</label>
                            <textarea
                                id="description"
                                value={data.description}
                                onChange={e => setData('description', e.target.value)}
                                className={`w-full rounded-md border ${errors.description ? 'border-red-300' : 'border-slate-300'} px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500`}
                                rows={3}
                            />
                            {errors.description && <p className="text-xs text-red-500">{errors.description}</p>}
                        </div>

                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <div className="space-y-1">
                                <label htmlFor="normal_balance" className="text-sm font-medium text-slate-700">Normal Balance</label>
                                <select
                                    id="normal_balance"
                                    value={data.normal_balance}
                                    disabled={accountType.is_default}
                                    onChange={e => setData('normal_balance', e.target.value as 'debit' | 'credit')}
                                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-slate-50 disabled:text-slate-500"
                                >
                                    <option value="debit">Debit</option>
                                    <option value="credit">Credit</option>
                                </select>
                            </div>

                            <div className="flex items-center gap-2 pt-6">
                                <input
                                    id="is_active"
                                    type="checkbox"
                                    checked={data.is_active}
                                    onChange={e => setData('is_active', e.target.checked)}
                                    className="size-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                />
                                <label htmlFor="is_active" className="text-sm font-medium text-slate-700">Is Active</label>
                            </div>
                        </div>

                        <div className="flex justify-end pt-4">
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center gap-2 rounded bg-[var(--color-primary)] px-6 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                                <Save className="size-4" /> {processing ? 'Updating...' : 'Update Account Type'}
                            </button>
                        </div>
                    </form>
                </div>
            </AppLayout>
        </>
    );
}
