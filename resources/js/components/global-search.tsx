import { router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandItem,
    CommandInput,
    CommandList,
    CommandShortcut,
} from '@/components/ui/command';
import { mainNavItems, settingsNavItems } from '@/config/navigation';
import { usePermissions } from '@/hooks/use-permissions';
import { toUrl } from '@/lib/utils';
import type { NavItem } from '@/types';

export function GlobalSearch() {
    const [open, setOpen] = useState(false);
    const { can } = usePermissions();

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'k' && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                setOpen((value) => !value);
            }
        };

        document.addEventListener('keydown', handleKeyDown);

        return () => document.removeEventListener('keydown', handleKeyDown);
    }, []);

    const visibleNavItems = mainNavItems.filter(
        (item) => !item.permission || can(item.permission),
    );

    const go = (href: NavItem['href']) => {
        setOpen(false);
        router.visit(toUrl(href));
    };

    return (
        <>
            <Button
                variant="outline"
                className="h-9 w-9 justify-start gap-2 px-2 text-muted-foreground sm:w-56 sm:px-3"
                onClick={() => setOpen(true)}
            >
                <Search className="size-4" />
                <span className="hidden sm:inline-flex">Search...</span>
                <CommandShortcut className="ml-auto hidden sm:inline-flex">
                    ⌘K
                </CommandShortcut>
            </Button>

            <CommandDialog
                open={open}
                onOpenChange={setOpen}
                title="Search"
                description="Quickly jump to a page"
            >
                <CommandInput placeholder="Type a page name..." />
                <CommandList>
                    <CommandEmpty>No results found.</CommandEmpty>
                    <CommandGroup heading="Navigation">
                        {visibleNavItems.map((item) => (
                            <CommandItem
                                key={item.title}
                                value={item.title}
                                onSelect={() => go(item.href)}
                            >
                                {item.icon && <item.icon />}
                                {item.title}
                            </CommandItem>
                        ))}
                    </CommandGroup>
                    <CommandGroup heading="Settings">
                        {settingsNavItems.map((item) => (
                            <CommandItem
                                key={item.title}
                                value={item.title}
                                onSelect={() => go(item.href)}
                            >
                                {item.title}
                            </CommandItem>
                        ))}
                    </CommandGroup>
                </CommandList>
            </CommandDialog>
        </>
    );
}
