import { Head, Link, usePage } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import UserController from '@/actions/App/Http/Controllers/UserController';
import Heading from '@/components/heading';
import { Can } from '@/components/shared/can';
import { DataTable } from '@/components/shared/data-table/data-table';
import { DataTablePagination } from '@/components/shared/data-table/data-table-pagination';
import { DataTableToolbar } from '@/components/shared/data-table/data-table-toolbar';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { columns } from '@/features/users/components/columns';
import type { UserRow } from '@/features/users/types';
import { useDataTable } from '@/hooks/use-data-table';
import { dashboard } from '@/routes';
import type { Paginated } from '@/types';

type UsersIndexProps = {
    users: Paginated<UserRow>;
    filters: { search?: string; role?: string; sort?: string };
    roles: string[];
};

export default function UsersIndex() {
    const { users, filters, roles } = usePage<UsersIndexProps>().props;

    const {
        sorting,
        pagination,
        search,
        onSortingChange,
        onPaginationChange,
        onSearchChange,
        setFilter,
    } = useDataTable({
        url: UserController.index.url(),
        meta: users.meta,
        filters,
        only: ['users', 'filters'],
    });

    return (
        <>
            <Head title="Users" />

            <div className="flex flex-1 flex-col gap-4 p-4">
                <div className="flex items-center justify-between">
                    <Heading
                        title="Users"
                        description="Manage user accounts, roles, and access."
                    />

                    <Can permission="users.create">
                        <Button asChild>
                            <Link href={UserController.create.url()}>
                                <Plus className="size-4" />
                                New user
                            </Link>
                        </Button>
                    </Can>
                </div>

                <DataTableToolbar
                    search={search}
                    onSearchChange={onSearchChange}
                    searchPlaceholder="Search users..."
                >
                    <Select
                        value={filters.role ?? 'all'}
                        onValueChange={(value) =>
                            setFilter(
                                'role',
                                value === 'all' ? undefined : value,
                            )
                        }
                    >
                        <SelectTrigger className="w-40">
                            <SelectValue placeholder="All roles" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All roles</SelectItem>
                            {roles.map((role) => (
                                <SelectItem key={role} value={role}>
                                    {role}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </DataTableToolbar>

                <DataTable
                    columns={columns}
                    data={users.data}
                    pageCount={users.meta.last_page}
                    sorting={sorting}
                    pagination={pagination}
                    onSortingChange={onSortingChange}
                    onPaginationChange={onPaginationChange}
                    emptyMessage="No users found."
                />

                <DataTablePagination
                    meta={users.meta}
                    onPageChange={(page) =>
                        onPaginationChange({
                            pageIndex: page - 1,
                            pageSize: users.meta.per_page,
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

UsersIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Users', href: UserController.index.url() },
    ],
};
