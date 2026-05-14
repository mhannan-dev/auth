import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Search, ChevronLeft, ChevronRight, ArrowUpDown, ArrowUp, ArrowDown, Database } from 'lucide-react';
import { cn } from '@/lib/utils';

const DEFAULT_PAGE_SIZE_OPTIONS = [5, 10, 20, 50, 1000, 2000, 5000];

export type Column<T> = {
  header: string;
  accessor: keyof T | ((row: T, index: number) => string | number | null | undefined);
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
  onSelectionChange,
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
    const q = search.toLowerCase();
    return data.filter((row, index) =>
      columns.some((col) => {
        const val =
          typeof col.accessor === 'function'
            ? col.accessor(row, index)
            : row[col.accessor];
        return val != null && String(val).toLowerCase().includes(q);
      }),
    );
  }, [columns, data, search]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    return [...filtered].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sortDir, sortKey]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / perPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = sorted.slice((safePage - 1) * perPage, safePage * perPage);
  const allSelected = paginated.length > 0 && paginated.every((r) => selectedKeys.has(keyExtractor(r)));
  const selectedRows = useMemo(
    () => data.filter((row) => selectedKeys.has(keyExtractor(row))),
    [data, keyExtractor, selectedKeys],
  );

  useEffect(() => {
    setSelectedKeys((prev) => {
      const validKeys = new Set(data.map(keyExtractor));
      const next = new Set([...prev].filter((key) => validKeys.has(key)));
      return next.size === prev.size ? prev : next;
    });
  }, [data, keyExtractor]);

  useEffect(() => {
    onSelectionChange?.(selectedRows);
  }, [onSelectionChange, selectedRows]);

  function toggleSelect(key: string | number) {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function toggleSelectAll() {
    if (allSelected) {
      setSelectedKeys(new Set());
    } else {
      setSelectedKeys(new Set(paginated.map(keyExtractor)));
    }
  }

  function handleSort(col: Column<T>) {
    if (!col.sortable || typeof col.accessor !== 'string') return;
    const key = col.accessor as keyof T;
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  }

  const visiblePages = useMemo(() => {
    const pages: (number | 'ellipsis')[] = [];
    const delta = 1;
    const left = Math.max(2, safePage - delta);
    const right = Math.min(totalPages - 1, safePage + delta);
    pages.push(1);
    if (left > 2) pages.push('ellipsis');
    for (let i = left; i <= right; i++) pages.push(i);
    if (right < totalPages - 1) pages.push('ellipsis');
    if (totalPages > 1) pages.push(totalPages);
    return pages;
  }, [safePage, totalPages]);

  const cellStyle = {
    padding: '10px 12px',
    fontSize: '14px',
    color: 'var(--color-ink)',
    verticalAlign: 'middle',
    borderTop: '1px solid var(--color-border-soft)',
  };

  return (
    <div className={cn('bg-white rounded', className)}
      style={{ border: '1px solid rgba(0,0,0,0.125)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
      <div className="px-5 py-5">
        {(searchable || pageSizeOptions) && (
          <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            {searchable && (
              <div className="relative w-full md:max-w-sm">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Search className="size-[14px]" />
                </span>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder={searchPlaceholder}
                  className="w-full rounded border py-2 pl-9 pr-3 text-sm outline-none"
                  style={{ borderColor: 'var(--color-border)' }}
                />
              </div>
            )}
            {pageSizeOptions && (
              <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--color-muted)' }}>
                <span>Show</span>
                <select
                  value={perPage}
                  onChange={(e) => {
                    setPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="rounded border px-2 py-1.5 text-sm outline-none"
                  style={{ borderColor: 'var(--color-border)', width: '96px' }}
                >
                  {pageSizeOptions.map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
                <span>entries</span>
              </div>
            )}
          </div>
        )}

        <div className="overflow-x-auto rounded border" style={{ borderColor: 'var(--color-border)' }}>
          <table className="w-full border-collapse" style={{ marginBottom: 0 }}>
            <thead>
              <tr>
                {selectable && (
                  <th className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-left whitespace-nowrap"
                    style={{ borderBottom: '2px solid var(--color-border)', background: '#f4f6f9', color: 'var(--color-muted)', width: '40px' }}>
                    <input type="checkbox" checked={allSelected} onChange={toggleSelectAll} className="accent-[var(--color-primary)]" />
                  </th>
                )}
                {columns.map((col) => (
                  <th
                    key={col.header}
                    className={cn('px-3 py-2 text-xs font-semibold uppercase tracking-wider text-left whitespace-nowrap', col.sortable && 'cursor-pointer')}
                    style={{ borderBottom: '2px solid var(--color-border)', background: '#f4f6f9', color: 'var(--color-muted)' }}
                    onClick={() => handleSort(col)}
                  >
                    <span className="inline-flex items-center gap-1">
                      {col.header}
                      {col.sortable && (
                        sortKey === col.accessor
                          ? sortDir === 'asc'
                            ? <ArrowUp className="size-[10px]" style={{ color: 'var(--color-primary)' }} />
                            : <ArrowDown className="size-[10px]" style={{ color: 'var(--color-primary)' }} />
                          : <ArrowUpDown className="size-[10px]" style={{ color: 'var(--color-muted)' }} />
                      )}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={selectable ? columns.length + 1 : columns.length}
                    className="text-center py-10 px-5"
                    style={{ ...cellStyle, color: 'var(--color-muted)' }}>
                    <Database className="inline size-[14px] mr-1" />
                    No data found.
                  </td>
                </tr>
              ) : (
                paginated.map((row, index) => {
                  const absoluteIndex = (safePage - 1) * perPage + index;
                  const key = keyExtractor(row);
                  const checked = selectedKeys.has(key);
                  return (
                    <tr key={key} className={cn(checked && 'bg-blue-50/70')}>
                      {selectable && (
                        <td style={cellStyle}>
                          <input type="checkbox" checked={checked} onChange={() => toggleSelect(key)} className="accent-[var(--color-primary)]" />
                        </td>
                      )}
                      {columns.map((col) => (
                        <td key={col.header} style={cellStyle}>
                          {col.cell
                            ? col.cell(row, absoluteIndex)
                            : typeof col.accessor === 'function'
                              ? col.accessor(row, absoluteIndex)
                              : (row[col.accessor] as ReactNode) ?? '-'}
                        </td>
                      ))}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-col gap-3 text-sm md:flex-row md:items-center md:justify-between" style={{ color: 'var(--color-muted)' }}>
          <span>
            {selectable && selectedKeys.size > 0
              ? `${selectedKeys.size} selected`
              : `Showing ${paginated.length} of ${sorted.length} records`}
          </span>
          <nav>
            <ul className="flex items-center gap-1 list-none p-0 m-0">
              <li>
                <button type="button" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={safePage <= 1}
                  className={cn('px-2.5 py-1.5 text-sm rounded cursor-pointer border', safePage <= 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100')}
                  style={{ borderColor: 'var(--color-border)' }}>
                  <ChevronLeft className="size-3" />
                </button>
              </li>
              {visiblePages.map((p, i) =>
                p === 'ellipsis' ? (
                  <li key={`e-${i}`}><span className="px-2.5 py-1.5 text-sm">...</span></li>
                ) : (
                  <li key={p}>
                    <button type="button" onClick={() => setCurrentPage(p)}
                      className={cn('px-2.5 py-1.5 text-sm rounded cursor-pointer border', p === safePage ? 'text-white' : 'hover:bg-gray-100')}
                      style={{ borderColor: 'var(--color-border)', background: p === safePage ? 'var(--color-primary)' : undefined, color: p === safePage ? '#fff' : undefined }}>
                      {p}
                    </button>
                  </li>
                ),
              )}
              <li>
                <button type="button" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={safePage >= totalPages}
                  className={cn('px-2.5 py-1.5 text-sm rounded cursor-pointer border', safePage >= totalPages ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100')}
                  style={{ borderColor: 'var(--color-border)' }}>
                  <ChevronRight className="size-3" />
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </div>
  );
}
