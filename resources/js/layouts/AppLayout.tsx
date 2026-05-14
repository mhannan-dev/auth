import { Link, useForm, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
    LayoutDashboard,
    Users,
    UserCog,
    Shield,
    List,
    History,
    CheckSquare,
    User,
    Key,
    Menu,
    ChevronRight,
    ChevronDown,
    LogOut,
    Gauge,
    Outdent,
} from 'lucide-react';
import { navigationSections } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import type { User as UserType } from '@/types';
import FlashMessage from '@/components/FlashMessage';

type AppLayoutProps = {
    title: string;
    children: ReactNode;
};

type SharedProps = {
    auth: {
        user: UserType;
        permissions: string[];
        groups: string[];
    };
    flash?: {
        status?: string | null;
    };
};

const iconMap: Record<string, typeof LayoutDashboard> = {
    Dashboard: Gauge,
    Users,
    Groups: UserCog,
    Permissions: Shield,
    'Content Types': List,
    'Activity Logs': History,
    Todos: CheckSquare,
    Profile: User,
    Password: Key,
};

export default function AppLayout({ title, children }: AppLayoutProps) {
    const page = usePage<SharedProps>();
    const { auth, flash } = page.props;
    const logout = useForm({});
    const currentPath = useMemo(() => {
        const [path] = page.url.split('?');
        if (!path) {
            return '/';
        }

        return path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
    }, [page.url]);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const visibleSections = useMemo(
        () =>
            navigationSections
                .map((section) => ({
                    ...section,
                    items: section.items.filter(
                        (item) =>
                            !item.requiredPermissions ||
                            item.requiredPermissions.every((permission) =>
                                auth.permissions.includes(permission),
                            ),
                    ),
                }))
                .filter((section) => section.items.length > 0),
        [auth.permissions],
    );

    const activeItemHrefs = useMemo(() => {
        const matchesPath = (href: string) =>
            currentPath === href || currentPath.startsWith(`${href}/`);

        const matchingHrefs = visibleSections
            .flatMap((section) => section.items)
            .map((item) => item.href)
            .filter(matchesPath)
            .sort((left, right) => right.length - left.length);

        return new Set(matchingHrefs.length > 0 ? [matchingHrefs[0]] : []);
    }, [currentPath, visibleSections]);

    const [openSections, setOpenSections] = useState<Record<string, boolean>>(() =>
        Object.fromEntries(
            visibleSections.map((section) => [
                section.title,
                section.items.some((item) => activeItemHrefs.has(item.href)),
            ]),
        ),
    );

    useEffect(() => {
        setOpenSections((previous) =>
            Object.fromEntries(
                visibleSections.map((section) => [
                    section.title,
                    section.items.some((item) => activeItemHrefs.has(item.href)) ||
                        previous[section.title] ||
                        false,
                ]),
            ),
        );
    }, [activeItemHrefs, visibleSections]);

    function toggleSection(sectionTitle: string) {
        setOpenSections((previous) => ({
            ...previous,
            [sectionTitle]: !previous[sectionTitle],
        }));
    }

    function isActive(href: string) {
        return activeItemHrefs.has(href);
    }

    const roleLabel = auth.user.is_superuser
        ? 'Administrator'
        : auth.user.is_staff
            ? 'Staff'
            : 'Member';

    return (
        <div className="min-h-screen bg-[var(--color-body-bg)] text-[var(--color-ink)]">
            <div
                className={cn(
                    'fixed inset-0 z-30 bg-slate-900/50 transition-opacity lg:hidden',
                    sidebarOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
                )}
                onClick={() => setSidebarOpen(false)}
            />

            <aside
                className={cn(
                    'fixed inset-y-0 left-0 z-40 flex flex-col border-r border-white/10 bg-[var(--color-sidebar-bg)] text-white shadow-2xl transition-all duration-300',
                    sidebarCollapsed ? 'lg:w-[92px]' : 'lg:w-[268px]',
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
                )}
            >
                <Link
                    href="/dashboard"
                    className="flex items-center gap-3 border-b border-white/10 px-5 py-4"
                >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-primary)] text-lg font-black shadow-lg shadow-blue-900/40">
                        A
                    </div>
                    {!sidebarCollapsed && (
                        <div>
                            <p className="text-base font-semibold tracking-wide text-white">
                                ACL Admin
                            </p>
                            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">
                                Control Center
                            </p>
                        </div>
                    )}
                </Link>

                <div className="border-b border-white/10 px-4 py-4">
                    <div className="flex items-center gap-3 rounded-2xl bg-white/[0.06] px-3 py-3 ring-1 ring-white/10">
                        {auth.user.avatar_url ? (
                            <img
                                src={auth.user.avatar_url}
                                alt={auth.user.name}
                                className="h-10 w-10 rounded-full object-cover ring-1 ring-white/10"
                            />
                        ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-sm font-bold uppercase text-white">
                                {auth.user.name.charAt(0)}
                            </div>
                        )}
                        {!sidebarCollapsed && (
                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-white">{auth.user.name}</p>
                                <p className="truncate text-xs text-slate-400">@{auth.user.username}</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto px-3 py-4">
                    {visibleSections.map((section) => (
                        <div key={section.title} className="mb-4">
                            {!sidebarCollapsed && (
                                <button
                                    type="button"
                                    onClick={() => toggleSection(section.title)}
                                    className="flex w-full items-center justify-between px-3 pb-2 text-left text-[11px] font-bold uppercase tracking-[0.24em] text-slate-500"
                                >
                                    <span>{section.title}</span>
                                    <ChevronRight
                                        className={cn(
                                            'size-3 transition-transform',
                                            openSections[section.title] && 'rotate-90',
                                        )}
                                    />
                                </button>
                            )}

                            {(sidebarCollapsed || openSections[section.title]) && (
                                <div className="space-y-1">
                                    {section.items.map((item) => {
                                        const active = isActive(item.href);
                                        const Icon = iconMap[item.label] || LayoutDashboard;

                                        return (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                title={sidebarCollapsed ? item.label : undefined}
                                                onClick={() => setSidebarOpen(false)}
                                                className={cn(
                                                    'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                                                    active
                                                        ? 'bg-[var(--color-sidebar-active)] text-white shadow-lg shadow-blue-950/30'
                                                        : 'text-slate-300 hover:bg-white/[0.07] hover:text-white',
                                                    sidebarCollapsed && 'justify-center',
                                                )}
                                            >
                                                <span
                                                    className={cn(
                                                        'flex h-9 w-9 items-center justify-center rounded-lg text-sm transition',
                                                        active
                                                            ? 'bg-white/16 text-white'
                                                            : 'bg-white/5 text-slate-400 group-hover:bg-white/10 group-hover:text-white',
                                                    )}
                                                >
                                                    <Icon className="size-[18px]" />
                                                </span>
                                                {!sidebarCollapsed && (
                                                    <span className="truncate">{item.label}</span>
                                                )}
                                            </Link>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </aside>
            <div
                className={cn(
                    'min-h-screen transition-all duration-300',
                    sidebarCollapsed ? 'lg:pl-[92px]' : 'lg:pl-[268px]',
                )}
            >
                <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
                    <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setSidebarOpen((value) => !value)}
                                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-slate-300 hover:text-slate-900 lg:hidden"
                            >
                                <Menu className="size-[18px]" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setSidebarCollapsed((value) => !value)}
                                className="hidden h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-slate-300 hover:text-slate-900 lg:inline-flex"
                            >
                                <Outdent className="size-[18px]" />
                            </button>
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">AdminLTE Style</p>
                                <h1 className="text-lg font-semibold text-slate-800">{title}</h1>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            

                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setProfileMenuOpen((value) => !value)}
                                    className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-sm transition hover:border-slate-300"
                                >
                                    {auth.user.avatar_url ? (
                                        <img
                                            src={auth.user.avatar_url}
                                            alt={auth.user.name}
                                            className="h-10 w-10 rounded-full object-cover"
                                        />
                                    ) : (
                                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-sm font-bold uppercase text-white">
                                            {auth.user.name.charAt(0)}
                                        </span>
                                    )}
                                    <span className="hidden text-left sm:block">
                                        <span className="block text-sm font-semibold text-slate-800">{auth.user.name}</span>
                                        <span className="block text-xs text-slate-500">{roleLabel}</span>
                                    </span>
                                    <ChevronDown className="size-3 text-slate-400" />
                                </button>

                                {profileMenuOpen && (
                                    <div className="absolute right-0 top-[calc(100%+0.75rem)] z-30 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-200/70">
                                        <div className="border-b border-slate-100 px-4 py-3">
                                            <p className="text-sm font-semibold text-slate-800">{auth.user.name}</p>
                                            <p className="text-xs text-slate-500">@{auth.user.username}</p>
                                        </div>
                                        <div className="p-2">
                                            <Link
                                                href="/profile"
                                                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
                                                onClick={() => setProfileMenuOpen(false)}
                                            >
                                                <User className="size-4 text-slate-400" />
                                                Profile
                                            </Link>
                                            <Link
                                                href="/profile/password"
                                                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
                                                onClick={() => setProfileMenuOpen(false)}
                                            >
                                                <Key className="size-4 text-slate-400" />
                                                Password
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => logout.post('/logout')}
                                                disabled={logout.processing}
                                                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-rose-600 transition hover:bg-rose-50"
                                            >
                                                <LogOut className="size-4" />
                                                {logout.processing ? 'Signing out...' : 'Sign out'}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </header>

                <main className="px-4 py-6 sm:px-6">
                    <div className="mb-5 flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white px-5 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Overview</p>
                            <h2 className="mt-1 text-2xl font-semibold text-slate-800">{title}</h2>
                        </div>
                        <ol className="flex items-center gap-2 text-sm list-none p-0 m-0">
                            <li>
                                <Link href="/dashboard" className="text-slate-500 no-underline hover:text-slate-700">Home</Link>
                            </li>
                            <li className="text-slate-400">/</li>
                            <li className="text-slate-700">{title}</li>
                        </ol>
                    </div>

                    <FlashMessage message={flash?.status} className="mb-5" />

                    <div>{children}</div>
                </main>

                <footer className="border-t border-slate-200 bg-white px-4 py-4 text-sm text-slate-500 sm:px-6">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                        <span>Copyright {new Date().getFullYear()} ACL Admin.</span>
                        <span>Built with Tailwind CSS and Flowbite.</span>
                    </div>
                </footer>
            </div>
        </div>
    );
}
