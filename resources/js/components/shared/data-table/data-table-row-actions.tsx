import { MoreHorizontal } from 'lucide-react';
import type { ComponentType } from 'react';
import { useConfirm } from '@/components/shared/confirm-dialog';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { usePermissions } from '@/hooks/use-permissions';

export type RowAction<TData> = {
    label: string;
    icon?: ComponentType<{ className?: string }>;
    onClick: (row: TData) => void;
    permission?: string;
    destructive?: boolean;
    confirm?: {
        title: string;
        description?: string;
    };
    separatorBefore?: boolean;
};

type DataTableRowActionsProps<TData> = {
    row: TData;
    actions: RowAction<TData>[];
};

export function DataTableRowActions<TData>({
    row,
    actions,
}: DataTableRowActionsProps<TData>) {
    const { can } = usePermissions();
    const confirmDialog = useConfirm();

    const visibleActions = actions.filter(
        (action) => !action.permission || can(action.permission),
    );

    if (visibleActions.length === 0) {
        return null;
    }

    const handleClick = async (action: RowAction<TData>) => {
        if (action.confirm) {
            const confirmed = await confirmDialog({
                title: action.confirm.title,
                description: action.confirm.description,
                variant: action.destructive ? 'destructive' : 'default',
                confirmText: action.label,
            });

            if (!confirmed) {
                return;
            }
        }

        action.onClick(row);
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 data-[state=open]:bg-muted"
                >
                    <MoreHorizontal className="size-4" />
                    <span className="sr-only">Open menu</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
                {visibleActions.map((action, index) => (
                    <div key={action.label}>
                        {action.separatorBefore && index > 0 && (
                            <DropdownMenuSeparator />
                        )}
                        <DropdownMenuItem
                            variant={
                                action.destructive ? 'destructive' : 'default'
                            }
                            onClick={() => handleClick(action)}
                        >
                            {action.icon && <action.icon className="size-4" />}
                            {action.label}
                        </DropdownMenuItem>
                    </div>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
