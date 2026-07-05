import { router } from '@inertiajs/react';
import type {
    OnChangeFn,
    PaginationState,
    SortingState,
} from '@tanstack/react-table';
import { useCallback, useMemo, useState } from 'react';
import type { PaginationMeta } from '@/types';

type FilterValue = string | number | undefined;

type UseDataTableOptions = {
    url: string;
    meta: PaginationMeta;
    filters: Record<string, FilterValue>;
    only: string[];
};

type Visit = {
    filter?: Record<string, FilterValue>;
    sort?: string;
    page?: number;
    per_page?: number;
};

/**
 * Bridges TanStack Table's server-driven state (sorting, pagination, filters)
 * to Inertia partial reloads, so listing pages only need to supply the
 * paginated resource + current filters from the backend's `dataTable()` trait.
 *
 * spatie/laravel-query-builder reads filter values from a nested `filter[x]`
 * query param (and `sort` separately, unnested) — this hook is what keeps
 * that convention as an internal detail pages never have to know about.
 */
export function useDataTable({
    url,
    meta,
    filters: rawFilters,
    only,
}: UseDataTableOptions) {
    // Laravel's `$request->only([...])` returns `[]` (not `{}`) when no
    // filters are active, which Inertia serializes as a JSON array. Accessing
    // e.g. `filters.sort` on that array resolves to `Array.prototype.sort`
    // (a function) instead of `undefined`, so normalize it defensively here.
    const filters: Record<string, FilterValue> = Array.isArray(rawFilters)
        ? {}
        : rawFilters;

    const { sort: initialSort, ...currentFilters } = filters;

    const [search, setSearch] = useState(
        (currentFilters.search as string | undefined) ?? '',
    );

    const sorting: SortingState = useMemo(() => {
        if (typeof initialSort !== 'string' || !initialSort) {
            return [];
        }

        return [
            {
                id: initialSort.replace(/^-/, ''),
                desc: initialSort.startsWith('-'),
            },
        ];
    }, [initialSort]);

    const pagination: PaginationState = {
        pageIndex: meta.current_page - 1,
        pageSize: meta.per_page,
    };

    const visit = useCallback(
        ({ filter, sort, page, per_page }: Visit) => {
            const mergedFilter = Object.fromEntries(
                Object.entries({ ...currentFilters, ...filter }).filter(
                    ([, value]) => value !== undefined && value !== '',
                ),
            );

            router.get(
                url,
                {
                    ...(Object.keys(mergedFilter).length
                        ? { filter: mergedFilter }
                        : {}),
                    sort: sort ?? initialSort,
                    page: page ?? meta.current_page,
                    per_page: per_page ?? meta.per_page,
                },
                { preserveState: true, preserveScroll: true, only },
            );
        },
        [
            currentFilters,
            initialSort,
            meta.current_page,
            meta.per_page,
            url,
            only,
        ],
    );

    const onSortingChange: OnChangeFn<SortingState> = (updater) => {
        const next = typeof updater === 'function' ? updater(sorting) : updater;
        const sort = next[0]
            ? `${next[0].desc ? '-' : ''}${next[0].id}`
            : undefined;

        visit({ sort, page: 1 });
    };

    const onPaginationChange: OnChangeFn<PaginationState> = (updater) => {
        const next =
            typeof updater === 'function' ? updater(pagination) : updater;

        visit({ page: next.pageIndex + 1, per_page: next.pageSize });
    };

    const setFilter = (key: string, value: string | undefined) => {
        visit({ filter: { [key]: value }, page: 1 });
    };

    const onSearchChange = (value: string) => {
        setSearch(value);
        visit({ filter: { search: value || undefined }, page: 1 });
    };

    return {
        sorting,
        pagination,
        search,
        onSortingChange,
        onPaginationChange,
        onSearchChange,
        setFilter,
    };
}
