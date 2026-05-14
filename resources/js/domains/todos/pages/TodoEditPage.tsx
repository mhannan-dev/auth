import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { List, Trash2 } from 'lucide-react';
import AppLayout from '@/layouts/AppLayout';
import ConfirmDeleteModal from '@/components/ConfirmDeleteModal';
import TodoForm from '@domains/todos/components/TodoForm';
import type { TodoRecord } from '@domains/todos/types';

type TodoEditPageProps = {
    todo: TodoRecord;
};

export default function TodoEditPage() {
    const { todo } = usePage<TodoEditPageProps>().props;
    const destroyForm = useForm({});
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    return (
        <>
            <Head title="Edit Todo" />
            <AppLayout title="Edit Todo">
                <div className="flex justify-end gap-2 mb-4">
                    <Link href="/todos"
                        className="inline-flex items-center gap-1.5 rounded border border-[var(--color-primary)] px-3 py-1.5 text-sm font-medium text-[var(--color-primary)] hover:bg-blue-50 no-underline">
                        <List className="size-4" /> Index
                    </Link>
                    <button
                        type="button"
                        disabled={destroyForm.processing}
                        className="inline-flex items-center gap-1.5 rounded border border-[var(--color-danger)] px-3 py-1.5 text-sm font-medium text-[var(--color-danger)] hover:bg-red-50"
                        onClick={() => setShowDeleteModal(true)}
                    >
                        <Trash2 className="size-4" />
                        {destroyForm.processing ? 'Deleting...' : 'Delete'}
                    </button>
                </div>

                <TodoForm mode="edit" todo={todo} />

                <ConfirmDeleteModal
                    open={showDeleteModal}
                    title="Delete todo?"
                    message={`This will permanently delete "${todo.name}". This action cannot be undone.`}
                    processing={destroyForm.processing}
                    onClose={() => setShowDeleteModal(false)}
                    onConfirm={() =>
                        destroyForm.delete(`/todos/${todo.id}`, {
                            onSuccess: () => setShowDeleteModal(false),
                            onError: () => setShowDeleteModal(false),
                        })
                    }
                />
            </AppLayout>
        </>
    );
}
