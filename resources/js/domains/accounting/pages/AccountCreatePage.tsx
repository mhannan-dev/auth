import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import { Save, ArrowLeft, Info } from 'lucide-react';
import type { AccountTypeRecord, AccountRecord } from '@domains/accounting/types';

type Props = {
    accountTypes: AccountTypeRecord[];
    availableParents: AccountRecord[];
};

export default function AccountCreatePage({ accountTypes, availableParents }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        account_type_id: '',
        parent_id: '',
        code: '',
        name: '',
        category: '',
        description: '',
        opening_balance: 0,
        is_active: true,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/accounts');
    };

    return (
        <>
            <Head title="Create Account" />
            <AppLayout title="Create Account">
                <div className="mb-4">
                    <Link href="/accounts" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 no-underline">
                        <ArrowLeft className="size-4" /> Back to Chart of Accounts
                    </Link>
                </div>

                <div className="max-w-4xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                            <div className="space-y-2">
                                <label htmlFor="account_type_id" className="text-sm font-semibold text-slate-700">Account Type</label>
                                <select
                                    id="account_type_id"
                                    value={data.account_type_id}
                                    onChange={e => setData('account_type_id', e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-3 text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                                >
                                    <option value="">Select Type</option>
                                    {accountTypes.map(type => (
                                        <option key={type.id} value={type.id!}>{type.name}</option>
                                    ))}
                                </select>
                                {errors.account_type_id && <p className="text-xs text-rose-500">{errors.account_type_id}</p>}
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="parent_id" className="text-sm font-semibold text-slate-700">Parent Account (Optional)</label>
                                <select
                                    id="parent_id"
                                    value={data.parent_id}
                                    onChange={e => setData('parent_id', e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-3 text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                                >
                                    <option value="">No Parent (Root)</option>
                                    {availableParents.map(parent => (
                                        <option key={parent.id} value={parent.id!}>{parent.code} - {parent.name}</option>
                                    ))}
                                </select>
                                {errors.parent_id && <p className="text-xs text-rose-500">{errors.parent_id}</p>}
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="code" className="text-sm font-semibold text-slate-700">Account Code</label>
                                <input
                                    id="code"
                                    type="text"
                                    value={data.code}
                                    onChange={e => setData('code', e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                                    placeholder="e.g. 1010"
                                />
                                {errors.code && <p className="text-xs text-rose-500">{errors.code}</p>}
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="name" className="text-sm font-semibold text-slate-700">Account Name</label>
                                <input
                                    id="name"
                                    type="text"
                                    value={data.name}
                                    onChange={e => setData('name', e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                                    placeholder="e.g. Petty Cash"
                                />
                                {errors.name && <p className="text-xs text-rose-500">{errors.name}</p>}
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="category" className="text-sm font-semibold text-slate-700">Category (Optional)</label>
                                <input
                                    id="category"
                                    type="text"
                                    value={data.category}
                                    onChange={e => setData('category', e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                                    placeholder="e.g. Current Asset"
                                />
                                {errors.category && <p className="text-xs text-rose-500">{errors.category}</p>}
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="opening_balance" className="text-sm font-semibold text-slate-700">Opening Balance</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-3.5 text-slate-400 text-sm">$</span>
                                    <input
                                        id="opening_balance"
                                        type="number"
                                        step="0.01"
                                        value={data.opening_balance}
                                        onChange={e => setData('opening_balance', parseFloat(e.target.value) || 0)}
                                        className="w-full rounded-xl border border-slate-300 pl-8 pr-4 py-3 text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                                    />
                                </div>
                                {errors.opening_balance && <p className="text-xs text-rose-500">{errors.opening_balance}</p>}
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="description" className="text-sm font-semibold text-slate-700">Description</label>
                            <textarea
                                id="description"
                                value={data.description}
                                onChange={e => setData('description', e.target.value)}
                                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                                rows={3}
                                placeholder="Purpose of this account..."
                            />
                        </div>

                        <div className="flex items-center gap-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
                            <input
                                id="is_active"
                                type="checkbox"
                                checked={data.is_active}
                                onChange={e => setData('is_active', e.target.checked)}
                                className="size-5 rounded-lg border-slate-300 text-blue-600 focus:ring-blue-500 transition-all"
                            />
                            <label htmlFor="is_active" className="text-sm font-semibold text-slate-700">This account is active and available for use</label>
                        </div>

                        <div className="flex items-center gap-3 rounded-xl bg-blue-50 p-4 text-blue-800 text-sm">
                            <Info className="size-5 shrink-0" />
                            <p>Make sure to follow the numbering standard (e.g., 1000 for Assets, 6000 for Expenses) for consistency across reports.</p>
                        </div>

                        <div className="flex justify-end pt-4">
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-8 py-3.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50 transition-all shadow-lg shadow-blue-200"
                            >
                                <Save className="size-4" /> {processing ? 'Creating Account...' : 'Create Account'}
                            </button>
                        </div>
                    </form>
                </div>
            </AppLayout>
        </>
    );
}
