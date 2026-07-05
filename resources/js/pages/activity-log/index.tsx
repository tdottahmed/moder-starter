import { Head, usePage } from '@inertiajs/react';
import ActivityLogController from '@/actions/App/Http/Controllers/ActivityLogController';
import Heading from '@/components/heading';
import { DataTable } from '@/components/shared/data-table/data-table';
import { DataTablePagination } from '@/components/shared/data-table/data-table-pagination';
import { DataTableToolbar } from '@/components/shared/data-table/data-table-toolbar';
import { columns } from '@/features/activity-log/components/columns';
import type { ActivityRow } from '@/features/activity-log/types';
import { useDataTable } from '@/hooks/use-data-table';
import { dashboard } from '@/routes';
import type { Paginated } from '@/types';

type ActivityLogIndexProps = {
    activities: Paginated<ActivityRow>;
    filters: { search?: string; event?: string; sort?: string };
};

export default function ActivityLogIndex() {
    const { activities, filters } = usePage<ActivityLogIndexProps>().props;

    const {
        sorting,
        pagination,
        search,
        onSortingChange,
        onPaginationChange,
        onSearchChange,
    } = useDataTable({
        url: ActivityLogController.index.url(),
        meta: activities.meta,
        filters,
        only: ['activities', 'filters'],
    });

    return (
        <>
            <Head title="Activity log" />

            <div className="flex flex-1 flex-col gap-4 p-4">
                <Heading
                    title="Activity log"
                    description="An audit trail of admin actions across the app."
                />

                <DataTableToolbar
                    search={search}
                    onSearchChange={onSearchChange}
                    searchPlaceholder="Search activity..."
                />

                <DataTable
                    columns={columns}
                    data={activities.data}
                    pageCount={activities.meta.last_page}
                    sorting={sorting}
                    pagination={pagination}
                    onSortingChange={onSortingChange}
                    onPaginationChange={onPaginationChange}
                    emptyMessage="No activity recorded yet."
                />

                <DataTablePagination
                    meta={activities.meta}
                    onPageChange={(page) =>
                        onPaginationChange({
                            pageIndex: page - 1,
                            pageSize: activities.meta.per_page,
                        })
                    }
                    onPageSizeChange={(pageSize) =>
                        onPaginationChange({ pageIndex: 0, pageSize })
                    }
                />
            </div>
        </>
    );
}

ActivityLogIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Activity log', href: ActivityLogController.index.url() },
    ],
};
