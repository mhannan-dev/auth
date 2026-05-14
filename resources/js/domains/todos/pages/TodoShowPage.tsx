import { Head, Link, usePage } from '@inertiajs/react';
import { List, Edit3, Calendar, Clock, Link2 } from 'lucide-react';
import AppLayout from '@/layouts/AppLayout';
import SectionPanel from '@/components/SectionPanel';
import type { TodoRecord } from '@domains/todos/types';
import { formatDate } from '@/lib/format';

type TodoShowPageProps = {
    todo: TodoRecord;
};

export default function TodoShowPage() {
    const { todo } = usePage<TodoShowPageProps>().props;

    return (
        <>
            <Head title={`View Todo: ${todo.name}`} />
            <AppLayout title="Todo Details">
                <div className="flex justify-end gap-2 mb-4">
                    <Link href="/todos"
                        className="inline-flex items-center gap-1.5 rounded border border-[var(--color-primary)] px-3 py-1.5 text-sm font-medium text-[var(--color-primary)] hover:bg-blue-50 no-underline">
                        <List className="size-4" /> Back to list
                    </Link>
                    <Link href={`/todos/${todo.id}/edit`}
                        className="inline-flex items-center gap-1.5 rounded bg-[var(--color-primary)] px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 no-underline">
                        <Edit3 className="size-4" /> Edit Todo
                    </Link>
                </div>

                <SectionPanel title="Todo Information">
                    <div className="space-y-6">
                        <div>
                            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Name</h3>
                            <p className="text-xl font-bold text-slate-900">{todo.name}</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                    <Link2 className="size-4" /> Slug
                                </h3>
                                <p className="text-slate-700 font-mono bg-slate-50 px-2 py-1 rounded border inline-block text-sm">
                                    {todo.slug || '-'}
                                </p>
                            </div>

                            <div>
                                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                    <Calendar className="size-4" /> Scheduled Date
                                </h3>
                                <p className="text-slate-700">
                                    {todo.date ? formatDate(todo.date) : 'Not scheduled'}
                                </p>
                            </div>
                        </div>

                        <div className="pt-6 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex items-center gap-2 text-sm text-slate-500">
                                <Clock className="size-4" />
                                <span>Created: {todo.created_at ? formatDate(todo.created_at) : '-'}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-slate-500">
                                <Clock className="size-4" />
                                <span>Last Updated: {todo.updated_at ? formatDate(todo.updated_at) : '-'}</span>
                            </div>
                        </div>
                    </div>
                </SectionPanel>
            </AppLayout>
        </>
    );
}
