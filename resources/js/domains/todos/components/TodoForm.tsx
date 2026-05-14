import { Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { todoSchema } from '@domains/todos/schemas/todo';
import type { TodoFormData, TodoRecord } from '@domains/todos/types';
import { toFieldErrors } from '@/lib/forms/zod';
import SectionPanel from '@/components/SectionPanel';

type TodoFormProps = {
    mode: 'create' | 'edit';
    todo: TodoRecord;
};

function normalizeTodo(todo: TodoRecord): TodoFormData {
    return {
        name: todo.name ?? '',
        slug: todo.slug ?? '',
        date: todo.date ? todo.date.slice(0, 16) : '',
    };
}

export default function TodoForm({ mode, todo }: TodoFormProps) {
    const form = useForm<TodoFormData>(normalizeTodo(todo));
    const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
    const generalError = (form.errors as Record<string, string | undefined>).general;

    function submit() {
        const parsed = todoSchema.safeParse({
            ...form.data,
            date: form.data.date ? new Date(form.data.date).toISOString() : '',
        });

        if (!parsed.success) {
            setClientErrors(toFieldErrors(parsed.error));
            return;
        }

        setClientErrors({});

        if (mode === 'create') {
            form.post('/todos', {
                preserveScroll: true,
            });

            return;
        }

        form.put(`/todos/${todo.id}`, {
            preserveScroll: true,
        });
    }

    return (
        <SectionPanel
            title={mode === 'create' ? 'Create Todo' : 'Edit Todo'}
            tools={
                <Link href="/todos" className="btn btn-sm btn-outline-primary">
                    Back to list
                </Link>
            }
        >
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    submit();
                }}
                className="space-y-5"
            >
                <div className="row">
                    <div className="col-md-6">
                        <div className="form-group">
                            <label className="text-sm font-semibold text-slate-700">
                                Name
                            </label>
                            <input
                                type="text"
                                value={form.data.name}
                                onChange={(event) =>
                                    form.setData('name', event.target.value)
                                }
                                className="form-control mt-2"
                                placeholder="Quarterly review"
                            />
                            {(clientErrors.name || form.errors.name) && (
                                <p className="text-sm text-rose-600">
                                    {clientErrors.name || form.errors.name}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="col-md-6">
                        <div className="form-group">
                            <label className="text-sm font-semibold text-slate-700">
                                Slug
                            </label>
                            <input
                                type="text"
                                value={form.data.slug}
                                onChange={(event) =>
                                    form.setData('slug', event.target.value)
                                }
                                className="form-control mt-2"
                                placeholder="Auto-generated if left blank"
                            />
                            {(clientErrors.slug || form.errors.slug) && (
                                <p className="text-sm text-rose-600">
                                    {clientErrors.slug || form.errors.slug}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="form-group">
                    <label className="text-sm font-semibold text-slate-700">
                        Schedule
                    </label>
                    <input
                        type="datetime-local"
                        value={form.data.date}
                        onChange={(event) => form.setData('date', event.target.value)}
                        className="form-control mt-2"
                    />
                    {(clientErrors.date || form.errors.date) && (
                        <p className="text-sm text-rose-600">
                            {clientErrors.date || form.errors.date}
                        </p>
                    )}
                </div>

                {generalError && (
                    <div className="alert border-rose-200 bg-rose-50 text-rose-700">
                        {generalError}
                    </div>
                )}

                <div className="flex items-center justify-between gap-3">
                    <div className="text-sm text-slate-500">
                        {mode === 'create'
                            ? 'The slug will be generated from the name if you leave it blank.'
                            : 'Updates are written through the service layer and will refresh cached list data.'}
                    </div>

                    <button
                        type="submit"
                        disabled={form.processing}
                        className="btn btn-primary"
                    >
                        {form.processing
                            ? mode === 'create'
                                ? 'Creating...'
                                : 'Saving...'
                            : mode === 'create'
                              ? 'Create Todo'
                              : 'Save Changes'}
                    </button>
                </div>
            </form>
        </SectionPanel>
    );
}
