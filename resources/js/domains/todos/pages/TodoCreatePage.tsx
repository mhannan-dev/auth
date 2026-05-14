import { Head, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/AppLayout';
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
                <TodoForm mode="create" todo={todo} />
            </AppLayout>
        </>
    );
}
