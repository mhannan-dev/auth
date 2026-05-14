import { Head, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
import PageIntro from '@/components/PageIntro';
import TodoForm from '@domains/todos/components/TodoForm';
import type { TodoRecord } from '@domains/todos/types';

type TodoCreatePageProps = {
    todo: TodoRecord;
};

export default function TodoCreatePage() {
    const { todo } = usePage<TodoCreatePageProps>().props;

    return (
        <>
            <Head title="Create Todo" />
            <AppLayout title="Create Todo">
                <PageIntro
                    eyebrow="Todo Workflow"
                    title="Create Todo"
                    description="This form uses client-side Zod validation before posting to Laravel FormRequest rules, keeping the Inertia feedback loop fast and predictable."
                />

                <TodoForm mode="create" todo={todo} />
            </AppLayout>
        </>
    );
}
