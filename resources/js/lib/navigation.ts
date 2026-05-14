export type NavigationItem = {
    label: string;
    href: string;
    requiredPermissions?: string[];
};

export type NavigationSection = {
    title: string;
    items: NavigationItem[];
};

export const navigationSections: NavigationSection[] = [
    {
        title: 'Overview',
        items: [
            {
                label: 'Dashboard',
                href: '/dashboard',
                requiredPermissions: ['view_dashboard'],
            },
        ],
    },
    {
        title: 'Access Control',
        items: [
            { label: 'Users', href: '/users', requiredPermissions: ['manage_users'] },
            { label: 'Groups', href: '/groups', requiredPermissions: ['manage_groups'] },
            {
                label: 'Permissions',
                href: '/permissions',
                requiredPermissions: ['manage_permissions'],
            },
            {
                label: 'Content Types',
                href: '/content-types',
                requiredPermissions: ['manage_permissions'],
            },
            {
                label: 'Activity Logs',
                href: '/activity-logs',
                requiredPermissions: ['view_activity_logs'],
            },
        ],
    },
    {
        title: 'Productivity',
        items: [{ label: 'Todos', href: '/todos', requiredPermissions: ['view_todo'] }],
    },
    {
        title: 'Account',
        items: [
            { label: 'Profile', href: '/profile' },
            { label: 'Password', href: '/profile/password' },
        ],
    },
];
