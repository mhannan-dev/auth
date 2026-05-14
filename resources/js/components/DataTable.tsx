import { useMemo, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

const DEFAULT_PAGE_SIZE_OPTIONS = [5, 10, 20, 50, 1000, 2000, 5000];

export type Column<T> = {
    header: string;
    accessor:
        | keyof T
        | ((row: T, index: number) => string | number | null | undefined);
    cell?: (row: T, index: number) => ReactNode;
    sortable?: boolean;
};

type DataTableProps<T> = {
    data: T[];
    columns: Column<T>[];
    keyExtractor: (row: T) => string | number;
    pageSize?: number;
    pageSizeOptions?: number[];
    searchable?: boolean;
    searchPlaceholder?: string;
    selectable?: boolean;
    onSelectionChange?: (selected: T[]) => void;
    className?: string;
};

export default function DataTable<T extends Record<string, unknown>>({
    data,
    columns,
    keyExtractor,
    pageSize = 10,
    pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
    searchable = true,
    searchPlaceholder = 'Search...',
    selectable = true,
    className,
}: DataTableProps<T>) {
    const [search, setSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(pageSize);
    const [selectedKeys, setSelectedKeys] = useState<Set<string | number>>(new Set());
    const [sortKey, setSortKey] = useState<keyof T | null>(null);
    const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

    const filtered = useMemo(() => {
        if (!search.trim()) return data;
        const query = search.toLowerCase();

        return data.filter((row, index) =>
            columns.some((col) => {
                const value =
                    typeof col.accessor === 'function'
                        ? col.accessor(row, index)
                        : row[col.accessor];

                return (
                    value != null && String(value).toLowerCase().includes(query)
                );
            }),
        );
    }, [columns, data, search]);

    const sorted = useMemo(() => {
        if (!sortKey) return filtered;

        return [...filtered].sort((a, b) => {
            const aValue = a[sortKey];
            const bValue = b[sortKey];

            if (aValue == null) return 1;
            if (bValue == null) return -1;

            const comparison = aValue < bValue ? -1 : aValue > bValue ? 1 : 0;

            return sortDir === 'asc' ? comparison : -comparison;
        });
    }, [filtered, sortDir, sortKey]);

    const totalPages = Math.max(1, Math.ceil(sorted.length / perPage));
    const safePage = Math.min(currentPage, totalPages);
    const paginated = sorted.slice((safePage - 1) * perPage, safePage * perPage);
    const allSelected =
        paginated.length > 0 && paginated.every((row) => selectedKeys.has(keyExtractor(row)));

    function toggleSelect(key: string | number) {
        setSelectedKeys((previous) => {
            const next = new Set(previous);

            if (next.has(key)) {
                next.delete(key);
            } else {
                next.add(key);
            }

            return next;
        });
    }

    function toggleSelectAll() {
        if (allSelected) {
            setSelectedKeys(new Set());
            return;
        }

        setSelectedKeys(new Set(paginated.map(keyExtractor)));
    }

    function handleSort(column: Column<T>) {
        if (!column.sortable || typeof column.accessor !== 'string') {
            return;
        }

        const key = column.accessor as keyof T;

        if (sortKey === key) {
            setSortDir((value) => (value === 'asc' ? 'desc' : 'asc'));
            return;
        }

        setSortKey(key);
        setSortDir('asc');
    }

    const visiblePages = useMemo(() => {
        const pages: (number | 'ellipsis')[] = [];
        const delta = 1;
        const left = Math.max(2, safePage - delta);
        const right = Math.min(totalPages - 1, safePage + delta);

        pages.push(1);

        if (left > 2) {
            pages.push('ellipsis');
        }

        for (let index = left; index <= right; index += 1) {
            pages.push(index);
        }

        if (right < totalPages - 1) {
            pages.push('ellipsis');
        }

        if (totalPages > 1) {
            pages.push(totalPages);
        }

        return pages;
    }, [safePage, totalPages]);

    return (
        <div className={cn('card rounded-3xl', className)}>
            <div className="card-body px-5 py-5">
                {(searchable || pageSizeOptions) && (
                    <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        {searchable && (
                            <label className="relative block w-full md:max-w-sm">
                                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                                    <i className="fas fa-search text-xs" />
                                </span>
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(event) => {
                                        setSearch(event.target.value);
                                        setCurrentPage(1);
                                    }}
                                    placeholder={searchPlaceholder}
                                    className="form-control pl-9"
                                />
                            </label>
                        )}

                        {pageSizeOptions && (
                            <div className="flex items-center gap-2 text-sm text-slate-500">
                                <span>Show</span>
                                <select
                                    value={perPage}
                                    onChange={(event) => {
                                        setPerPage(Number(event.target.value));
                                        setCurrentPage(1);
                                    }}
                                    className="form-control form-control-sm w-24"
                                >
                                    {pageSizeOptions.map((size) => (
                                        <option key={size} value={size}>
                                            {size}
                                        </option>
                                    ))}
                                </select>
                                <span>entries</span>
                            </div>
                        )}
                    </div>
                )}

                <div className="table-responsive rounded-2xl border border-slate-200">
                    <table className="table table-hover table-striped">
                        <thead>
                            <tr>
                                {selectable && (
                                    <th className="w-10">
                                        <input
                                            type="checkbox"
                                            checked={allSelected}
                                            onChange={toggleSelectAll}
                                            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                        />
                                    </th>
                                )}
                                {columns.map((column) => (
                                    <th
                                        key={column.header}
                                        className={cn(
                                            'select-none',
                                            column.sortable && 'cursor-pointer',
                                        )}
                                        onClick={() => handleSort(column)}
                                    >
                                        <span className="flex items-center gap-1">
                                            {column.header}
                                            {column.sortable && (
                                                <i
                                                    className={cn(
                                                        'fas text-[10px]',
                                                        sortKey === column.accessor
                                                            ? sortDir === 'asc'
                                                                ? 'fa-sort-up text-blue-600'
                                                                : 'fa-sort-down text-blue-600'
                                                            : 'fa-sort text-slate-400',
                                                    )}
                                                />
                                            )}
                                        </span>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {paginated.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={selectable ? columns.length + 1 : columns.length}
                                        className="px-4 py-10 text-center text-sm text-slate-500"
                                    >
                                        <i className="fas fa-database mr-2" />
                                        No data found.
                                    </td>
                                </tr>
                            ) : (
                                paginated.map((row, index) => {
                                    const absoluteIndex = (safePage - 1) * perPage + index;
                                    const key = keyExtractor(row);
                                    const checked = selectedKeys.has(key);

                                    return (
                                        <tr
                                            key={key}
                                            className={cn(
                                                checked && 'bg-blue-50/70',
                                            )}
                                        >
                                            {selectable && (
                                                <td>
                                                    <input
                                                        type="checkbox"
                                                        checked={checked}
                                                        onChange={() => toggleSelect(key)}
                                                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                                    />
                                                </td>
                                            )}
                                            {columns.map((column) => (
                                                <td key={column.header}>
                                                    {column.cell
                                                        ? column.cell(row, absoluteIndex)
                                                        : typeof column.accessor === 'function'
                                                          ? column.accessor(row, absoluteIndex)
                                                          : (row[column.accessor] as ReactNode) ??
                                                            '-'}
                                                </td>
                                            ))}
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="mt-4 flex flex-col gap-3 text-sm text-slate-500 md:flex-row md:items-center md:justify-between">
                    <span>
                        {selectable && selectedKeys.size > 0
                            ? `${selectedKeys.size} selected`
                            : `Showing ${paginated.length} of ${sorted.length} records`}
                    </span>

                    <nav>
                        <ul className="pagination mb-0">
                            <li className={cn('page-item', safePage <= 1 && 'disabled')}>
                                <button
                                    type="button"
                                    className="page-link"
                                    onClick={() =>
                                        setCurrentPage((page) => Math.max(1, page - 1))
                                    }
                                    disabled={safePage <= 1}
                                >
                                    <i className="fas fa-chevron-left" />
                                </button>
                            </li>
                            {visiblePages.map((page, index) =>
                                page === 'ellipsis' ? (
                                    <li key={`ellipsis-${index}`} className="page-item disabled">
                                        <span className="page-link">...</span>
                                    </li>
                                ) : (
                                    <li
                                        key={page}
                                        className={cn(
                                            'page-item',
                                            page === safePage && 'active',
                                        )}
                                    >
                                        <button
                                            type="button"
                                            className="page-link"
                                            onClick={() => setCurrentPage(page)}
                                        >
                                            {page}
                                        </button>
                                    </li>
                                ),
                            )}
                            <li
                                className={cn(
                                    'page-item',
                                    safePage >= totalPages && 'disabled',
                                )}
                            >
                                <button
                                    type="button"
                                    className="page-link"
                                    onClick={() =>
                                        setCurrentPage((page) =>
                                            Math.min(totalPages, page + 1),
                                        )
                                    }
                                    disabled={safePage >= totalPages}
                                >
                                    <i className="fas fa-chevron-right" />
                                </button>
                            </li>
                        </ul>
                    </nav>
                </div>
            </div>
        </div>
    );
}
