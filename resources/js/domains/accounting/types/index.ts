export type AccountTypeRecord = {
    id: number | null;
    parent_id: number | null;
    parent_name?: string | null;
    name: string;
    code: string;
    description: string | null;
    normal_balance: 'debit' | 'credit';
    is_active: boolean;
    is_default: boolean;
    created_at?: string | null;
    updated_at?: string | null;
};

export type AccountRecord = {
    id: number | null;
    account_type_id: number;
    account_type_name?: string;
    parent_id: number | null;
    parent_name?: string | null;
    code: string;
    name: string;
    category: string | null;
    level: number;
    description: string | null;
    opening_balance: number;
    current_balance: number;
    is_active: boolean;
    is_system: boolean;
    created_at?: string | null;
    updated_at?: string | null;
    children?: AccountRecord[];
};

export type JournalItemRecord = {
    id: number | null;
    journal_id: number | null;
    account_id: number;
    account_name?: string;
    account_code?: string;
    debit: number;
    credit: number;
    description: string | null;
};

export type JournalRecord = {
    id: number | null;
    date: string;
    reference: string | null;
    description: string | null;
    created_by: number | null;
    creator_name?: string | null;
    items: JournalItemRecord[];
    total_debit?: number;
    total_credit?: number;
    created_at?: string | null;
    updated_at?: string | null;
};
