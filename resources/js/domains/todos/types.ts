export type TodoRecord = {
    id: number | null;
    name: string;
    slug: string | null;
    date: string | null;
    created_at?: string | null;
    updated_at?: string | null;
};

export type TodoFormData = {
    name: string;
    slug: string;
    date: string;
};
