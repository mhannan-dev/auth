import { Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { todoSchema } from '@domains/todos/schemas/todo';
import type { TodoFormData, TodoRecord } from '@domains/todos/types';
import { toFieldErrors } from '@/lib/forms/zod';
import SectionPanel from '@/components/SectionPanel';
import FormField from '@/components/FormField';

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
                <div className={`grid grid-cols-1 gap-4 ${mode === 'create' ? 'md:grid-cols-2' : ''}`}>
                    <FormField
                        label="Name"
                        value={form.data.name}
                        onChange={(event) => form.setData('name', event.target.value)}
                        error={clientErrors.name || form.errors.name}
                        placeholder="e.g. Quarterly review"
                        required
                    />

                    {mode === 'create' ? (
                        <FormField
                            label="Slug"
                            value={form.data.slug}
                            onChange={(event) => form.setData('slug', event.target.value)}
                            error={clientErrors.slug || form.errors.slug}
                            placeholder="auto-generated-if-blank"
                            hint="Unique identifier used in URLs."
                        />
                    ) : null}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                        type="datetime-local"
                        label="Schedule"
                        value={form.data.date}
                        onChange={(event) => form.setData('date', event.target.value)}
                        error={clientErrors.date || form.errors.date}
                    />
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
