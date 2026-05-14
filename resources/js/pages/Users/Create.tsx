import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Plus, Shield } from 'lucide-react';
import AppLayout from '@/layouts/AppLayout';
import FormField from '@/components/FormField';
import SectionPanel from '@/components/SectionPanel';

export default function UsersCreate() {
    const form = useForm({
        username: '',
        first_name: '',
        last_name: '',
        email: '',
        password: '',
        password_confirmation: '',
        is_active: true,
        is_staff: false,
        is_superuser: false,
    });

    return (
        <>
            <Head title="Add User" />
            <AppLayout title="Add User">
                <SectionPanel
                    title="Create User"
                    tools={
                        <Link href="/users" className="inline-flex items-center gap-1.5 rounded border border-[var(--color-primary)] px-3 py-1.5 text-sm font-medium text-[var(--color-primary)] hover:bg-blue-50 no-underline">
                            <ArrowLeft className="size-4" /> Back to users
                        </Link>
                    }
                >
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.post('/users');
                        }}
                        className="space-y-5"
                    >
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <FormField
                                label="Username"
                                value={form.data.username}
                                onChange={(event) => form.setData('username', event.target.value)}
                                error={form.errors.username}
                                placeholder="e.g. jdoe"
                                required
                            />
                            <FormField
                                label="Email"
                                type="email"
                                value={form.data.email}
                                onChange={(event) => form.setData('email', event.target.value)}
                                error={form.errors.email}
                                placeholder="jdoe@example.com"
                                required
                            />
                            <FormField
                                label="First Name"
                                value={form.data.first_name}
                                onChange={(event) => form.setData('first_name', event.target.value)}
                                error={form.errors.first_name}
                                required
                            />
                            <FormField
                                label="Last Name"
                                value={form.data.last_name}
                                onChange={(event) => form.setData('last_name', event.target.value)}
                                error={form.errors.last_name}
                            />
                            <FormField
                                label="Password"
                                type="password"
                                value={form.data.password}
                                onChange={(event) => form.setData('password', event.target.value)}
                                error={form.errors.password}
                                required
                            />
                            <FormField
                                label="Confirm Password"
                                type="password"
                                value={form.data.password_confirmation}
                                onChange={(event) => form.setData('password_confirmation', event.target.value)}
                                error={form.errors.password_confirmation}
                                required
                            />
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
                                <Shield className="size-4" /> Account Status
                            </p>
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                                <label className="flex items-center gap-3 text-sm text-slate-700">
                                    <input
                                        type="checkbox"
                                        checked={form.data.is_active}
                                        onChange={(event) => form.setData('is_active', event.target.checked)}
                                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                    />
                                    <span>Active user</span>
                                </label>
                                <label className="flex items-center gap-3 text-sm text-slate-700">
                                    <input
                                        type="checkbox"
                                        checked={form.data.is_staff}
                                        onChange={(event) => form.setData('is_staff', event.target.checked)}
                                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                    />
                                    <span>Staff access</span>
                                </label>
                                <label className="flex items-center gap-3 text-sm text-slate-700">
                                    <input
                                        type="checkbox"
                                        checked={form.data.is_superuser}
                                        onChange={(event) => form.setData('is_superuser', event.target.checked)}
                                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                    />
                                    <span>Superuser</span>
                                </label>
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="inline-flex items-center gap-1.5 rounded bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-70"
                            >
                                <Plus className="size-4" />
                                {form.processing ? 'Creating...' : 'Add User'}
                            </button>
                        </div>
                    </form>
                </SectionPanel>
            </AppLayout>
        </>
    );
}
