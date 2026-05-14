import { Head, Link, useForm } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { Plus, Trash2, Save, ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react';
import AppLayout from '@/layouts/AppLayout';
import { cn } from '@/lib/utils';
import type { AccountRecord } from '@domains/accounting/types';

type Props = {
    accounts: AccountRecord[];
};

type JournalItemInput = {
    account_id: string | number;
    debit: number;
    credit: number;
    description: string;
};

export default function JournalCreatePage({ accounts }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        date: new Date().toISOString().split('T')[0],
        reference: '',
        description: '',
        items: [
            { account_id: '', debit: 0, credit: 0, description: '' },
            { account_id: '', debit: 0, credit: 0, description: '' },
        ] as JournalItemInput[],
    });

    const [totals, setTotals] = useState({ debit: 0, credit: 0 });

    useEffect(() => {
        const debit = data.items.reduce((sum, item) => sum + (Number(item.debit) || 0), 0);
        const credit = data.items.reduce((sum, item) => sum + (Number(item.credit) || 0), 0);
        setTotals({ debit, credit });
    }, [data.items]);

    const addItem = () => {
        setData('items', [
            ...data.items,
            { account_id: '', debit: 0, credit: 0, description: '' }
        ]);
    };

    const removeItem = (index: number) => {
        if (data.items.length <= 2) return;
        const newItems = [...data.items];
        newItems.splice(index, 1);
        setData('items', newItems);
    };

    const updateItem = (index: number, field: keyof JournalItemInput, value: any) => {
        const newItems = [...data.items];
        
        if (field === 'debit') {
            const val = parseFloat(value) || 0;
            newItems[index].debit = val;
            if (val > 0) newItems[index].credit = 0;
        } else if (field === 'credit') {
            const val = parseFloat(value) || 0;
            newItems[index].credit = val;
            if (val > 0) newItems[index].debit = 0;
        } else {
            newItems[index] = { ...newItems[index], [field]: value };
        }
        
        setData('items', newItems);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/journals');
    };

    const isBalanced = totals.debit > 0 && Math.abs(totals.debit - totals.credit) < 0.01;

    return (
        <>
            <Head title="New Journal Entry" />
            <AppLayout title="New Journal Entry">
                <div className="mb-4">
                    <Link href="/journals" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 no-underline">
                        <ArrowLeft className="size-4" /> Back to Journals
                    </Link>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Transaction Date</label>
                                <input
                                    type="date"
                                    value={data.date}
                                    onChange={e => setData('date', e.target.value)}
                                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                                />
                                {errors.date && <p className="text-xs text-rose-500">{errors.date}</p>}
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Reference / Voucher No.</label>
                                <input
                                    type="text"
                                    value={data.reference}
                                    onChange={e => setData('reference', e.target.value)}
                                    placeholder="Auto-generated if empty"
                                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                                />
                                {errors.reference && <p className="text-xs text-rose-500">{errors.reference}</p>}
                            </div>
                            <div className="space-y-2 md:col-span-3">
                                <label className="text-sm font-semibold text-slate-700">General Description</label>
                                <textarea
                                    value={data.description}
                                    onChange={e => setData('description', e.target.value)}
                                    placeholder="Purpose of this transaction..."
                                    rows={2}
                                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                        <div className="grid grid-cols-12 bg-slate-50 border-b border-slate-200 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 px-4">
                            <div className="col-span-4">Account</div>
                            <div className="col-span-2 text-right px-2">Debit</div>
                            <div className="col-span-2 text-right px-2">Credit</div>
                            <div className="col-span-3 px-2">Memo</div>
                            <div className="col-span-1"></div>
                        </div>

                        <div className="divide-y divide-slate-100">
                            {data.items.map((item, index) => (
                                <div key={index} className="grid grid-cols-12 gap-3 p-4 items-start group">
                                    <div className="col-span-4 space-y-1">
                                        <select
                                            value={item.account_id}
                                            onChange={e => updateItem(index, 'account_id', e.target.value)}
                                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                                        >
                                            <option value="">Select Account</option>
                                            {accounts.map(acc => (
                                                <option key={acc.id} value={acc.id!}>{acc.code} - {acc.name}</option>
                                            ))}
                                        </select>
                                        {errors[`items.${index}.account_id`] && <p className="text-[10px] text-rose-500">{errors[`items.${index}.account_id`]}</p>}
                                    </div>
                                    <div className="col-span-2">
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={item.debit || ''}
                                            onChange={e => updateItem(index, 'debit', parseFloat(e.target.value) || 0)}
                                            placeholder="0.00"
                                            className="w-full text-right rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={item.credit || ''}
                                            onChange={e => updateItem(index, 'credit', parseFloat(e.target.value) || 0)}
                                            placeholder="0.00"
                                            className="w-full text-right rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
                                        />
                                    </div>
                                    <div className="col-span-3">
                                        <input
                                            type="text"
                                            value={item.description}
                                            onChange={e => updateItem(index, 'description', e.target.value)}
                                            placeholder="Line description..."
                                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                                        />
                                    </div>
                                    <div className="col-span-1 flex justify-end">
                                        <button
                                            type="button"
                                            onClick={() => removeItem(index)}
                                            disabled={data.items.length <= 2}
                                            className="p-2 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all disabled:opacity-30"
                                        >
                                            <Trash2 className="size-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="p-4 bg-slate-50/50 border-t border-slate-100 flex justify-between items-center">
                            <button
                                type="button"
                                onClick={addItem}
                                className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-700"
                            >
                                <Plus className="size-4" /> Add Row
                            </button>

                            <div className="flex gap-12 pr-12">
                                <div className="text-right">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Debit</p>
                                    <p className="text-lg font-mono font-bold text-emerald-600">
                                        {new Intl.NumberFormat('en-US', { minimumFractionDigits: 2 }).format(totals.debit)}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Credit</p>
                                    <p className="text-lg font-mono font-bold text-rose-600">
                                        {new Intl.NumberFormat('en-US', { minimumFractionDigits: 2 }).format(totals.credit)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                            {isBalanced ? (
                                <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-100">
                                    <CheckCircle2 className="size-5" />
                                    <span className="text-sm font-semibold">Entry is balanced</span>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 text-rose-700 bg-rose-50 px-4 py-2 rounded-xl border border-rose-100">
                                    <AlertCircle className="size-5" />
                                    <span className="text-sm font-semibold">
                                        {totals.debit === 0 && totals.credit === 0 
                                            ? "Enter amounts" 
                                            : `Out of balance by ${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2 }).format(Math.abs(totals.debit - totals.credit))}`}
                                    </span>
                                </div>
                            )}
                            {errors.general && <p className="text-sm text-rose-600 font-bold ml-4">{errors.general}</p>}
                        </div>

                        <button
                            type="submit"
                            disabled={processing || !isBalanced}
                            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-10 py-4 text-base font-bold text-white hover:bg-blue-700 disabled:opacity-50 transition-all shadow-lg shadow-blue-200"
                        >
                            <Save className="size-5" /> {processing ? 'Posting...' : 'Post Journal Entry'}
                        </button>
                    </div>
                </form>
            </AppLayout>
        </>
    );
}
