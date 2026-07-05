<?php

namespace App\Http\Controllers;

use App\Http\Resources\ActivityResource;
use App\Support\DataTable\BuildsDataTableQuery;
use Illuminate\Database\Eloquent\Builder;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Activitylog\Models\Activity;
use Spatie\QueryBuilder\AllowedFilter;

class ActivityLogController extends Controller
{
    use BuildsDataTableQuery;

    public function index(): Response
    {
        $this->authorize('viewAny', Activity::class);

        $activities = $this->dataTable(
            Activity::query()->with('causer'),
            sortable: ['created_at'],
            filterable: [
                AllowedFilter::callback('search', function (Builder $query, $value) {
                    $query->where('description', 'LIKE', "%{$value}%");
                }),
                AllowedFilter::exact('event'),
            ],
        );

        return Inertia::render('activity-log/index', [
            'activities' => ActivityResource::collection($activities),
            'filters' => $this->dataTableFilters(['search', 'event', 'sort']),
        ]);
    }
}
