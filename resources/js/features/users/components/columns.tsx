import { router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { Pencil, Trash2 } from 'lucide-react';
import UserController from '@/actions/App/Http/Controllers/UserController';
import { DataTableColumnHeader } from '@/components/shared/data-table/data-table-column-header';
import { DataTableRowActions } from '@/components/shared/data-table/data-table-row-actions';
import type { RowAction } from '@/components/shared/data-table/data-table-row-actions';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import type { UserRow } from '@/features/users/types';

function initials(name: string): string {
    return name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

export const columns: ColumnDef<UserRow>[] = [
    {
        accessorKey: 'name',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Name" />
        ),
        cell: ({ row }) => (
            <div className="flex items-center gap-3">
                <Avatar className="size-8">
                    <AvatarImage src={row.original.avatar_url ?? undefined} />
                    <AvatarFallback>
                        {initials(row.original.name)}
                    </AvatarFallback>
                </Avatar>
                <div>
                    <div className="font-medium">{row.original.name}</div>
                    <div className="text-sm text-muted-foreground">
                        {row.original.email}
                    </div>
                </div>
            </div>
        ),
    },
    {
        accessorKey: 'roles',
        header: 'Roles',
        enableSorting: false,
        cell: ({ row }) => (
            <div className="flex gap-1">
                {row.original.roles.map((role) => (
                    <Badge key={role} variant="secondary">
                        {role}
                    </Badge>
                ))}
            </div>
        ),
    },
    {
        accessorKey: 'created_at',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Joined" />
        ),
        cell: ({ row }) =>
            new Date(row.original.created_at).toLocaleDateString(),
    },
    {
        id: 'actions',
        cell: ({ row }) => {
            const actions: RowAction<UserRow>[] = [
                {
                    label: 'Edit',
                    icon: Pencil,
                    permission: 'users.update',
                    onClick: (user) =>
                        router.visit(UserController.edit.url(user.id)),
                },
                {
                    label: 'Delete',
                    icon: Trash2,
                    permission: 'users.delete',
                    destructive: true,
                    separatorBefore: true,
                    confirm: {
                        title: 'Delete this user?',
                        description:
                            'This will soft-delete the user. They can be restored later.',
                    },
                    onClick: (user) =>
                        router.delete(UserController.destroy.url(user.id), {
                            preserveScroll: true,
                        }),
                },
            ];

            return <DataTableRowActions row={row.original} actions={actions} />;
        },
    },
];
