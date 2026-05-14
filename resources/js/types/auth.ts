export type User = {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    name: string;
    email: string;
    avatar_path?: string | null;
    avatar_url?: string | null;
    is_active: boolean;
    is_staff: boolean;
    is_superuser: boolean;
    last_login: string | null;
    date_joined: string;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User | null;
    permissions: string[];
    groups: string[];
};
