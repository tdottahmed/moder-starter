import type { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@/components/shared/data-table/data-table-column-header';
import { Badge } from '@/components/ui/badge';
import type { ActivityRow } from '@/features/activity-log/types';

export const columns: ColumnDef<ActivityRow>[] = [
    {
        accessorKey: 'description',
        header: 'Description',
        cell: ({ row }) => (
            <div>
                <div className="font-medium">{row.original.description}</div>
                {row.original.subject_type && (
                    <div className="text-sm text-muted-foreground">
                        {row.original.subject_type}
                    </div>
                )}
            </div>
        ),
    },
    {
        accessorKey: 'event',
        header: 'Event',
        enableSorting: false,
        cell: ({ row }) =>
            row.original.event ? (
                <Badge variant="secondary">{row.original.event}</Badge>
            ) : null,
    },
    {
        accessorKey: 'causer',
        header: 'Causer',
        enableSorting: false,
        cell: ({ row }) => row.original.causer ?? 'System',
    },
    {
        accessorKey: 'created_at',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="When" />
        ),
        cell: ({ row }) => new Date(row.original.created_at).toLocaleString(),
    },
];
