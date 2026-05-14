import { Head, Link, useForm, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import PageIntro from '@/components/PageIntro';
import TodoForm from '@domains/todos/components/TodoForm';
import type { TodoRecord } from '@domains/todos/types';

type TodoEditPageProps = {
    todo: TodoRecord;
};

export default function TodoEditPage() {
    const { todo } = usePage<TodoEditPageProps>().props;
    const destroyForm = useForm({});

    return (
        <>
            <Head title="Edit Todo" />
            <AppLayout title="Edit Todo">
                <PageIntro
                    eyebrow="Todo Workflow"
                    title={todo.name}
                    description="Edits go through the Todo service so slug generation, cache invalidation, and structured logging stay consistent."
                    actions={
                        <div className="flex gap-2">
                            <Link href="/todos" className="btn btn-sm btn-outline-primary">
                                Index
                            </Link>
                            <button
                                type="button"
                                disabled={destroyForm.processing}
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => destroyForm.delete(`/todos/${todo.id}`)}
                            >
                                {destroyForm.processing ? 'Deleting...' : 'Delete'}
                            </button>
                        </div>
                    }
                />

                <TodoForm mode="edit" todo={todo} />
            </AppLayout>
        </>
    );
}
