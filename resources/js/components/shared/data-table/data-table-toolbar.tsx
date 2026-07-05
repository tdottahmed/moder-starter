import { Search } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { useDebouncedCallback } from '@/hooks/use-debounced-callback';

type DataTableToolbarProps = {
    search: string;
    onSearchChange: (value: string) => void;
    searchPlaceholder?: string;
    children?: ReactNode;
    actions?: ReactNode;
};

export function DataTableToolbar({
    search,
    onSearchChange,
    searchPlaceholder = 'Search...',
    children,
    actions,
}: DataTableToolbarProps) {
    const [value, setValue] = useState(search);
    const debouncedOnSearchChange = useDebouncedCallback(onSearchChange, 300);

    return (
        <div className="flex items-center justify-between gap-2">
            <div className="flex flex-1 items-center gap-2">
                <div className="relative w-full max-w-sm">
                    <Search className="absolute top-1/2 left-2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={value}
                        onChange={(event) => {
                            setValue(event.target.value);
                            debouncedOnSearchChange(event.target.value);
                        }}
                        placeholder={searchPlaceholder}
                        className="pl-8"
                    />
                </div>
                {children}
            </div>

            {actions}
        </div>
    );
}
