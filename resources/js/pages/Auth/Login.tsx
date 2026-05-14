import { Head, useForm, usePage } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

type PageProps = {
    flash?: {
        status?: string | null;
    };
    errors?: Record<string, string>;
};
// Login component 
export default function Login() {
    const { flash } = usePage<PageProps>().props;
    const [showPassword, setShowPassword] = useState(false);
    const form = useForm({
        username: '',
        password: '',
        remember: false,
    });
    const demoUsers = [
        {
            label: 'Admin',
            username: 'admin',
            email: 'admin@yopmail.com',
            password: 'password',
        },
        {
            label: 'Manager',
            username: 'manager',
            email: 'manager@yopmail.com',
            password: 'password',
        },
        {
            label: 'Member',
            username: 'member',
            email: 'member@yopmail.com',
            password: 'password',
        },
    ];
    // Event handler
    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post('/login');
    }
    // Helper / Utility
    function useDemoCredential(credential: string, password: string) {
        form.setData({
            username: credential,
            password,
            remember: false,
        });
    }

    return (
        <>
            <Head title="Login" />
            <div className="min-h-screen bg-[var(--color-body-bg)] px-4 py-10 sm:px-6">
                <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl grid-cols-1 overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-2xl shadow-slate-200/60 lg:grid-cols-[1.05fr_0.95fr]">
                    <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900 px-8 py-10 text-white sm:px-10 lg:px-12">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(96,165,250,0.24),transparent_30%),radial-gradient(circle_at_bottom_left,rgba(15,23,42,0.7),transparent_40%)]" />
                        <div className="relative z-10 flex h-full flex-col">
                            <div className="flex items-center gap-4">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-xl font-black ring-1 ring-white/20">
                                    A
                                </div>
                                <div>
                                    <p className="text-lg font-semibold tracking-wide">
                                        AdminPanel
                                    </p>
                                    <p className="text-xs uppercase tracking-[0.32em] text-blue-200">
                                        Secure Workspace
                                    </p>
                                </div>
                            </div>

                            <div className="mt-12 max-w-xl">
                                <p className="text-xs font-bold uppercase tracking-[0.3em] text-blue-200">
                                    Tailwind + Flowbite
                                </p>
                                <h1 className="mt-4 text-4xl font-semibold tracking-tight">
                                    Simple admin dashboard access, without the clutter.
                                </h1>
                                <p className="mt-5 text-sm leading-7 text-slate-200">
                                    Sign in to manage users, groups, permissions, and activity
                                    records from a cleaner AdminLTE-inspired interface.
                                </p>
                            </div>

                            <div className="mt-10 grid gap-4 sm:grid-cols-3">
                                <div className="rounded-2xl border border-white/10 bg-white/[0.08] px-4 py-4">
                                    <p className="text-2xl font-bold">ACL</p>
                                    <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-300">
                                        Access control
                                    </p>
                                </div>
                                <div className="rounded-2xl border border-white/10 bg-white/[0.08] px-4 py-4">
                                    <p className="text-2xl font-bold">Audit</p>
                                    <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-300">
                                        Activity history
                                    </p>
                                </div>
                                <div className="rounded-2xl border border-white/10 bg-white/[0.08] px-4 py-4">
                                    <p className="text-2xl font-bold">Teams</p>
                                    <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-300">
                                        Group workflows
                                    </p>
                                </div>
                            </div>

                            <div className="mt-auto hidden gap-3 pt-10 lg:flex lg:flex-col">
                                {[
                                    'Enterprise-ready access reviews',
                                    'Role-based assignment management',
                                    'Consistent dashboard navigation',
                                ].map((item) => (
                                    <div
                                        key={item}
                                        className="flex items-center gap-3 text-sm text-slate-200"
                                    >
                                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/10">
                                            <i className="fas fa-check text-xs" />
                                        </span>
                                        <span>{item}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center px-6 py-10 sm:px-10">
                        <div className="mx-auto w-full max-w-md">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-[0.28em] text-blue-600">
                                    Sign In
                                </p>
                                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
                                    Welcome back
                                </h2>
                                <p className="mt-2 text-sm text-slate-500">
                                    Use your account to enter the admin workspace.
                                </p>
                            </div>

                            {flash?.status ? (
                                <div className="alert alert-success mt-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                                    <i className="fas fa-circle-check" />
                                    {flash.status}
                                </div>
                            ) : null}

                            <form onSubmit={submit} className="mt-8 space-y-5">
                                <div className="form-group">
                                    <label
                                        htmlFor="username"
                                        className="text-sm font-semibold text-slate-700"
                                    >
                                        Username or email
                                    </label>
                                    <input
                                        id="username"
                                        type="text"
                                        value={form.data.username}
                                        onChange={(event) =>
                                            form.setData('username', event.target.value)
                                        }
                                        className="form-control mt-2"
                                        placeholder="admin@example.com"
                                    />
                                    {form.errors.username ? (
                                        <p className="text-sm text-rose-600">
                                            {form.errors.username}
                                        </p>
                                    ) : null}
                                </div>

                                <div className="form-group">
                                    <div className="flex items-center justify-between">
                                        <label
                                            htmlFor="password"
                                            className="text-sm font-semibold text-slate-700"
                                        >
                                            Password
                                        </label>
                                        <button
                                            type="button"
                                            className="text-sm font-medium text-blue-600 transition hover:text-blue-700"
                                        >
                                            Forgot password?
                                        </button>
                                    </div>
                                    <div className="input-group mt-2">
                                        <input
                                            id="password"
                                            type={showPassword ? 'text' : 'password'}
                                            value={form.data.password}
                                            onChange={(event) =>
                                                form.setData('password', event.target.value)
                                            }
                                            className="form-control"
                                            placeholder="Enter your password"
                                        />
                                        <div className="input-group-append">
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword((value) => !value)}
                                                className="btn rounded-l-none border border-l-0 border-slate-300 bg-white px-4 text-slate-500 shadow-none hover:bg-slate-50"
                                                tabIndex={-1}
                                            >
                                                <i
                                                    className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}
                                                />
                                            </button>
                                        </div>
                                    </div>
                                    {form.errors.password ? (
                                        <p className="text-sm text-rose-600">
                                            {form.errors.password}
                                        </p>
                                    ) : null}
                                </div>

                                <label className="flex items-center gap-3 text-sm text-slate-600">
                                    <input
                                        type="checkbox"
                                        checked={form.data.remember}
                                        onChange={(event) =>
                                            form.setData('remember', event.target.checked)
                                        }
                                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                    />
                                    <span>Remember me</span>
                                </label>

                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="btn btn-primary w-full justify-center py-3 text-sm"
                                >
                                    {form.processing ? (
                                        <>
                                            <i className="fas fa-spinner mr-2 animate-spin" />
                                            Signing in...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fas fa-right-to-bracket mr-2" />
                                            Sign in
                                        </>
                                    )}
                                </button>
                            </form>

                            <div className="mt-8 rounded-3xl border border-slate-200 bg-slate-50 p-5">
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <p className="text-sm font-semibold text-slate-800">
                                            Demo Accounts
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Click a shortcut to autofill credentials.
                                        </p>
                                    </div>
                                    <span className="rounded-full bg-blue-100 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-blue-700">
                                        Quick Fill
                                    </span>
                                </div>

                                <div className="mt-4 space-y-3">
                                    {demoUsers.map((demoUser) => (
                                        <div
                                            key={demoUser.username}
                                            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                                        >
                                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                                <div>
                                                    <p className="text-sm font-semibold text-slate-800">
                                                        {demoUser.label}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        @{demoUser.username}
                                                    </p>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            useDemoCredential(
                                                                demoUser.username,
                                                                demoUser.password,
                                                            )
                                                        }
                                                        className="btn btn-sm btn-outline-primary"
                                                    >
                                                        Username
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            useDemoCredential(
                                                                demoUser.email,
                                                                demoUser.password,
                                                            )
                                                        }
                                                        className="btn btn-sm btn-outline-primary"
                                                    >
                                                        Email
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
