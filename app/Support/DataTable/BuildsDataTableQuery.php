<?php

namespace App\Support\DataTable;

use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Spatie\QueryBuilder\AllowedFilter;
use Spatie\QueryBuilder\AllowedSort;
use Spatie\QueryBuilder\QueryBuilder;

trait BuildsDataTableQuery
{
    /**
     * Build a sorted, filtered, paginated query for a data table listing page.
     *
     * @template TModel of Model
     *
     * @param  Builder<TModel>|class-string<TModel>  $query
     * @param  array<int, string|AllowedSort>  $sortable
     * @param  array<int, string|AllowedFilter>  $filterable
     * @param  array<int, string>  $defaultSort
     * @return LengthAwarePaginator<int, TModel>
     */
    protected function dataTable(
        Builder|string $query,
        array $sortable = [],
        array $filterable = [],
        array $defaultSort = ['-created_at'],
        int $defaultPerPage = 15,
    ): LengthAwarePaginator {
        return QueryBuilder::for($query)
            ->allowedSorts(...$sortable)
            ->allowedFilters(...$filterable)
            ->defaultSort(...$defaultSort)
            ->paginate(request()->integer('per_page', $defaultPerPage))
            ->withQueryString();
    }

    /**
     * Pluck the given filter/sort keys for an Inertia `filters` prop.
     *
     * spatie/laravel-query-builder reads filter values from a nested
     * `filter[x]` query param and `sort` unnested — this un-nests them back
     * into the flat shape listing pages (and `useDataTable`) work with.
     *
     * Cast to object so an empty result serializes as JSON `{}` rather than
     * `[]` — PHP can't tell an empty list from an empty map, and `[]` on the
     * frontend means `filters.sort` resolves to `Array.prototype.sort`
     * instead of `undefined`.
     *
     * @param  array<int, string>  $keys
     */
    protected function dataTableFilters(array $keys): object
    {
        $values = [...request()->input('filter', []), ...request()->only('sort')];

        return (object) array_intersect_key($values, array_flip($keys));
    }
}
