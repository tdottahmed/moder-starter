import { Head } from '@inertiajs/react';
import type {
    ColumnDef,
    PaginationState,
    SortingState,
} from '@tanstack/react-table';
import {
    Bold,
    CreditCard,
    Info,
    Italic,
    LogOut,
    Pencil,
    Plus,
    Settings,
    Star,
    Trash2,
    Underline,
    User as UserIcon,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { toast } from 'sonner';
import Heading from '@/components/heading';
import { Can } from '@/components/shared/can';
import { useConfirm } from '@/components/shared/confirm-dialog';
import { DataTable } from '@/components/shared/data-table/data-table';
import { DataTableColumnHeader } from '@/components/shared/data-table/data-table-column-header';
import { DataTablePagination } from '@/components/shared/data-table/data-table-pagination';
import { DataTableRowActions } from '@/components/shared/data-table/data-table-row-actions';
import type { RowAction } from '@/components/shared/data-table/data-table-row-actions';
import { DataTableToolbar } from '@/components/shared/data-table/data-table-toolbar';
import { Combobox } from '@/components/shared/form/combobox';
import { DatePicker } from '@/components/shared/form/date-picker';
import { FileUpload } from '@/components/shared/form/file-upload';
import { RichTextEditor } from '@/components/shared/form/rich-text-editor';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSeparator,
    InputOTPSlot,
} from '@/components/ui/input-otp';
import { Label } from '@/components/ui/label';
import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Toggle } from '@/components/ui/toggle';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { usePermissions } from '@/hooks/use-permissions';
import { dashboard } from '@/routes';

function Section({
    title,
    description,
    children,
}: {
    title: string;
    description?: string;
    children: ReactNode;
}) {
    return (
        <section className="space-y-4 border-t pt-8 first:border-t-0 first:pt-0">
            <Heading variant="small" title={title} description={description} />
            {children}
        </section>
    );
}

// Tailwind v4's JIT scanner needs literal class strings — a template
// literal like `bg-${token}` can't be statically detected, so each swatch
// spells out its classes in full. Text color is chosen per-swatch for
// contrast rather than assumed from `{token}-foreground`: this kit's
// `--destructive-foreground` is intentionally the *same* hue as
// `--destructive` (used as tinted text on a normal background elsewhere,
// e.g. destructive dropdown menu items), which would be invisible here.
const THEME_SWATCHES = [
    {
        label: 'Primary',
        token: '--primary',
        className: 'bg-primary text-primary-foreground',
    },
    {
        label: 'Secondary',
        token: '--secondary',
        className: 'bg-secondary text-secondary-foreground',
    },
    {
        label: 'Muted',
        token: '--muted',
        className: 'bg-muted text-muted-foreground',
    },
    {
        label: 'Accent',
        token: '--accent',
        className: 'bg-accent text-accent-foreground',
    },
    {
        label: 'Destructive',
        token: '--destructive',
        className: 'bg-destructive text-white',
    },
    {
        label: 'Success',
        token: '--success',
        className: 'bg-success text-success-foreground',
    },
    {
        label: 'Warning',
        token: '--warning',
        className: 'bg-warning text-warning-foreground',
    },
    {
        label: 'Info',
        token: '--info',
        className: 'bg-info text-info-foreground',
    },
    {
        label: 'Sidebar',
        token: '--sidebar',
        className: 'bg-sidebar text-sidebar-foreground',
    },
] as const;

type DemoTask = {
    id: number;
    title: string;
    status: 'todo' | 'in_progress' | 'done';
    priority: 'low' | 'medium' | 'high';
};

const DEMO_TASKS: DemoTask[] = [
    {
        id: 1,
        title: 'Write onboarding docs',
        status: 'todo',
        priority: 'medium',
    },
    {
        id: 2,
        title: 'Fix avatar upload symlink',
        status: 'done',
        priority: 'high',
    },
    {
        id: 3,
        title: 'Add dark mode toggle tests',
        status: 'in_progress',
        priority: 'low',
    },
    {
        id: 4,
        title: 'Wire activity log filters',
        status: 'done',
        priority: 'medium',
    },
    {
        id: 5,
        title: 'Review permission seeder',
        status: 'todo',
        priority: 'high',
    },
    {
        id: 6,
        title: 'Polish empty states',
        status: 'in_progress',
        priority: 'low',
    },
    {
        id: 7,
        title: 'Add bulk actions extension point',
        status: 'todo',
        priority: 'medium',
    },
];

const statusVariant: Record<
    DemoTask['status'],
    'secondary' | 'outline' | 'default'
> = {
    todo: 'outline',
    in_progress: 'secondary',
    done: 'default',
};

const demoColumns: ColumnDef<DemoTask>[] = [
    {
        accessorKey: 'title',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Task" />
        ),
    },
    {
        accessorKey: 'status',
        header: 'Status',
        enableSorting: false,
        cell: ({ row }) => (
            <Badge variant={statusVariant[row.original.status]}>
                {row.original.status.replace('_', ' ')}
            </Badge>
        ),
    },
    {
        accessorKey: 'priority',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Priority" />
        ),
    },
    {
        id: 'actions',
        cell: ({ row }) => {
            const actions: RowAction<DemoTask>[] = [
                {
                    label: 'Edit',
                    icon: Pencil,
                    onClick: (task) => toast.info(`Editing "${task.title}"`),
                },
                {
                    label: 'Delete',
                    icon: Trash2,
                    destructive: true,
                    separatorBefore: true,
                    confirm: {
                        title: 'Delete this task?',
                        description:
                            'This is a demo action — nothing is actually deleted.',
                    },
                    onClick: (task) => toast.success(`Deleted "${task.title}"`),
                },
            ];

            return <DataTableRowActions row={row.original} actions={actions} />;
        },
    },
];

export default function Dashboard() {
    const { can } = usePermissions();
    const confirm = useConfirm();

    const [search, setSearch] = useState('');
    const [sorting, setSorting] = useState<SortingState>([]);
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 3,
    });

    const filteredSorted = useMemo(() => {
        let data = DEMO_TASKS.filter((task) =>
            task.title.toLowerCase().includes(search.toLowerCase()),
        );

        if (sorting[0]) {
            const { id, desc } = sorting[0];
            data = [...data].sort((a, b) => {
                const av = a[id as keyof DemoTask];
                const bv = b[id as keyof DemoTask];

                if (av < bv) {
                    return desc ? 1 : -1;
                }

                if (av > bv) {
                    return desc ? -1 : 1;
                }

                return 0;
            });
        }

        return data;
    }, [search, sorting]);

    const pageCount = Math.max(
        1,
        Math.ceil(filteredSorted.length / pagination.pageSize),
    );
    const pageData = filteredSorted.slice(
        pagination.pageIndex * pagination.pageSize,
        pagination.pageIndex * pagination.pageSize + pagination.pageSize,
    );

    const [combobox, setCombobox] = useState('');
    const [date, setDate] = useState<Date>();
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [bio, setBio] = useState(
        '<p>Write something <strong>rich</strong>.</p>',
    );
    const [otp, setOtp] = useState('');
    const [toggleGroupValue, setToggleGroupValue] = useState('bold');

    const handleStandaloneConfirm = async () => {
        const confirmed = await confirm({
            title: 'Are you sure?',
            description:
                'This is the standalone useConfirm() hook, usable anywhere in the tree.',
            confirmText: 'Yes, continue',
        });

        toast[confirmed ? 'success' : 'info'](
            confirmed ? 'Confirmed.' : 'Cancelled.',
        );
    };

    return (
        <>
            <Head title="Dashboard" />

            <div className="flex flex-1 flex-col gap-4 p-4">
                <Heading
                    title="Component showcase"
                    description="Every shared and shadcn/ui component available in this template, section by section."
                />

                <div className="space-y-10">
                    <Section
                        title="Theme colors"
                        description="Defined once in resources/css/theme.css — edit that file to rebrand."
                    >
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                            {THEME_SWATCHES.map(
                                ({ token, label, className }) => (
                                    <div
                                        key={token}
                                        className={`flex h-16 flex-col justify-between rounded-md border p-2 text-xs font-medium ${className}`}
                                    >
                                        <span>{label}</span>
                                        <span className="opacity-70">
                                            {token}
                                        </span>
                                    </div>
                                ),
                            )}
                        </div>
                    </Section>

                    <Section title="Buttons">
                        <div className="flex flex-wrap items-center gap-3">
                            <Button>Default</Button>
                            <Button variant="secondary">Secondary</Button>
                            <Button variant="outline">Outline</Button>
                            <Button variant="ghost">Ghost</Button>
                            <Button variant="link">Link</Button>
                            <Button variant="destructive">Destructive</Button>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <Button size="sm">Small</Button>
                            <Button size="default">Default</Button>
                            <Button size="lg">Large</Button>
                            <Button size="icon">
                                <Star />
                            </Button>
                            <Button disabled>Disabled</Button>
                        </div>
                    </Section>

                    <Section title="Badges & avatars">
                        <div className="flex flex-wrap items-center gap-3">
                            <Badge>Default</Badge>
                            <Badge variant="secondary">Secondary</Badge>
                            <Badge variant="outline">Outline</Badge>
                            <Badge variant="destructive">Destructive</Badge>
                        </div>
                        <div className="flex items-center gap-3">
                            <Avatar>
                                <AvatarImage src="https://github.com/shadcn.png" />
                                <AvatarFallback>SC</AvatarFallback>
                            </Avatar>
                            <Avatar>
                                <AvatarFallback>AB</AvatarFallback>
                            </Avatar>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Avatar>
                                        <AvatarFallback>?</AvatarFallback>
                                    </Avatar>
                                </TooltipTrigger>
                                <TooltipContent>
                                    Hover for a tooltip
                                </TooltipContent>
                            </Tooltip>
                        </div>
                    </Section>

                    <Section title="Alerts">
                        <Alert>
                            <Info />
                            <AlertTitle>Heads up</AlertTitle>
                            <AlertDescription>
                                This is the default alert variant.
                            </AlertDescription>
                        </Alert>
                        <Alert variant="destructive">
                            <Info />
                            <AlertTitle>Something went wrong</AlertTitle>
                            <AlertDescription>
                                This is the destructive alert variant.
                            </AlertDescription>
                        </Alert>
                    </Section>

                    <Section title="Form controls">
                        <div className="grid gap-6 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="showcase-input">Input</Label>
                                <Input
                                    id="showcase-input"
                                    placeholder="Type something..."
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="showcase-textarea">
                                    Textarea
                                </Label>
                                <Textarea
                                    id="showcase-textarea"
                                    placeholder="Type a longer message..."
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Select</Label>
                                <Select defaultValue="viewer">
                                    <SelectTrigger className="w-full">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="admin">
                                            Admin
                                        </SelectItem>
                                        <SelectItem value="manager">
                                            Manager
                                        </SelectItem>
                                        <SelectItem value="viewer">
                                            Viewer
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>One-time passcode</Label>
                                <InputOTP
                                    maxLength={6}
                                    value={otp}
                                    onChange={setOtp}
                                >
                                    <InputOTPGroup>
                                        <InputOTPSlot index={0} />
                                        <InputOTPSlot index={1} />
                                        <InputOTPSlot index={2} />
                                    </InputOTPGroup>
                                    <InputOTPSeparator />
                                    <InputOTPGroup>
                                        <InputOTPSlot index={3} />
                                        <InputOTPSlot index={4} />
                                        <InputOTPSlot index={5} />
                                    </InputOTPGroup>
                                </InputOTP>
                            </div>

                            <div className="space-y-3">
                                <Label>Checkbox</Label>
                                <div className="flex items-center gap-2">
                                    <Checkbox
                                        id="showcase-checkbox"
                                        defaultChecked
                                    />
                                    <Label
                                        htmlFor="showcase-checkbox"
                                        className="font-normal"
                                    >
                                        Notify me about updates
                                    </Label>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <Label>Switch</Label>
                                <div className="flex items-center gap-2">
                                    <Switch
                                        id="showcase-switch"
                                        defaultChecked
                                    />
                                    <Label
                                        htmlFor="showcase-switch"
                                        className="font-normal"
                                    >
                                        Enable two-factor auth
                                    </Label>
                                </div>
                            </div>

                            <div className="space-y-3 md:col-span-2">
                                <Label>Radio group</Label>
                                <RadioGroup
                                    defaultValue="viewer"
                                    className="flex gap-6"
                                >
                                    <div className="flex items-center gap-2">
                                        <RadioGroupItem
                                            value="admin"
                                            id="role-admin"
                                        />
                                        <Label
                                            htmlFor="role-admin"
                                            className="font-normal"
                                        >
                                            Admin
                                        </Label>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <RadioGroupItem
                                            value="manager"
                                            id="role-manager"
                                        />
                                        <Label
                                            htmlFor="role-manager"
                                            className="font-normal"
                                        >
                                            Manager
                                        </Label>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <RadioGroupItem
                                            value="viewer"
                                            id="role-viewer"
                                        />
                                        <Label
                                            htmlFor="role-viewer"
                                            className="font-normal"
                                        >
                                            Viewer
                                        </Label>
                                    </div>
                                </RadioGroup>
                            </div>
                        </div>
                    </Section>

                    <Section
                        title="Combobox & date picker"
                        description="components/shared/form — recipes built from Command+Popover and Calendar+Popover."
                    >
                        <div className="grid gap-6 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label>Combobox</Label>
                                <Combobox
                                    options={[
                                        { label: 'Admin', value: 'admin' },
                                        { label: 'Manager', value: 'manager' },
                                        { label: 'Viewer', value: 'viewer' },
                                    ]}
                                    value={combobox}
                                    onChange={setCombobox}
                                    placeholder="Select a role"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Date picker</Label>
                                <DatePicker value={date} onChange={setDate} />
                            </div>
                        </div>
                    </Section>

                    <Section title="File upload">
                        <div className="max-w-sm">
                            <FileUpload
                                value={avatarFile}
                                onChange={setAvatarFile}
                            />
                        </div>
                    </Section>

                    <Section title="Rich text editor">
                        <RichTextEditor value={bio} onChange={setBio} />
                    </Section>

                    <Section title="Dialogs">
                        <div className="flex flex-wrap items-center gap-3">
                            <Dialog>
                                <DialogTrigger asChild>
                                    <Button variant="outline">
                                        Open dialog
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Edit profile</DialogTitle>
                                        <DialogDescription>
                                            A standard shadcn Dialog.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className="space-y-2">
                                        <Label htmlFor="dialog-name">
                                            Name
                                        </Label>
                                        <Input
                                            id="dialog-name"
                                            defaultValue="Admin User"
                                        />
                                    </div>
                                    <DialogFooter>
                                        <DialogClose asChild>
                                            <Button variant="outline">
                                                Cancel
                                            </Button>
                                        </DialogClose>
                                        <DialogClose asChild>
                                            <Button>Save</Button>
                                        </DialogClose>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>

                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button variant="destructive">
                                        Open alert dialog
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>
                                            Are you absolutely sure?
                                        </AlertDialogTitle>
                                        <AlertDialogDescription>
                                            The raw shadcn AlertDialog primitive
                                            — used to build the headless
                                            confirm-dialog pattern below.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>
                                            Cancel
                                        </AlertDialogCancel>
                                        <AlertDialogAction>
                                            Continue
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>

                            <Button
                                variant="outline"
                                onClick={handleStandaloneConfirm}
                            >
                                Try useConfirm()
                            </Button>
                        </div>
                    </Section>

                    <Section title="Overlays">
                        <div className="flex flex-wrap items-center gap-3">
                            <Sheet>
                                <SheetTrigger asChild>
                                    <Button variant="outline">
                                        Open sheet
                                    </Button>
                                </SheetTrigger>
                                <SheetContent>
                                    <SheetHeader>
                                        <SheetTitle>Settings</SheetTitle>
                                        <SheetDescription>
                                            A slide-in panel, useful for
                                            secondary forms or details.
                                        </SheetDescription>
                                    </SheetHeader>
                                    <SheetFooter>
                                        <Button>Save changes</Button>
                                    </SheetFooter>
                                </SheetContent>
                            </Sheet>

                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button variant="outline">
                                        Open popover
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="text-sm">
                                    Popovers anchor floating content to a
                                    trigger element.
                                </PopoverContent>
                            </Popover>

                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button variant="outline">
                                        Hover for tooltip
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    A short hint on hover.
                                </TooltipContent>
                            </Tooltip>
                        </div>
                    </Section>

                    <Section title="Menus">
                        <div className="flex flex-wrap items-center gap-3">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="outline">
                                        Open dropdown
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="w-56">
                                    <DropdownMenuLabel>
                                        My account
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuGroup>
                                        <DropdownMenuItem>
                                            <UserIcon />
                                            Profile
                                            <DropdownMenuShortcut>
                                                ⇧⌘P
                                            </DropdownMenuShortcut>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem>
                                            <CreditCard />
                                            Billing
                                        </DropdownMenuItem>
                                        <DropdownMenuItem>
                                            <Settings />
                                            Settings
                                        </DropdownMenuItem>
                                    </DropdownMenuGroup>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem variant="destructive">
                                        <LogOut />
                                        Log out
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>

                            <NavigationMenu>
                                <NavigationMenuList>
                                    <NavigationMenuItem>
                                        <NavigationMenuTrigger>
                                            Resources
                                        </NavigationMenuTrigger>
                                        <NavigationMenuContent>
                                            <ul className="grid w-64 gap-1 p-2">
                                                <li>
                                                    <NavigationMenuLink>
                                                        <div className="font-medium">
                                                            Documentation
                                                        </div>
                                                        <div className="text-muted-foreground">
                                                            Guides and API
                                                            reference.
                                                        </div>
                                                    </NavigationMenuLink>
                                                </li>
                                                <li>
                                                    <NavigationMenuLink>
                                                        <div className="font-medium">
                                                            Changelog
                                                        </div>
                                                        <div className="text-muted-foreground">
                                                            Recent updates.
                                                        </div>
                                                    </NavigationMenuLink>
                                                </li>
                                            </ul>
                                        </NavigationMenuContent>
                                    </NavigationMenuItem>
                                </NavigationMenuList>
                            </NavigationMenu>
                        </div>
                    </Section>

                    <Section title="Toggles & breadcrumb">
                        <div className="flex flex-wrap items-center gap-6">
                            <Toggle aria-label="Toggle underline">
                                <Underline />
                            </Toggle>

                            <ToggleGroup
                                type="single"
                                value={toggleGroupValue}
                                onValueChange={(value) =>
                                    value && setToggleGroupValue(value)
                                }
                            >
                                <ToggleGroupItem value="bold" aria-label="Bold">
                                    <Bold />
                                </ToggleGroupItem>
                                <ToggleGroupItem
                                    value="italic"
                                    aria-label="Italic"
                                >
                                    <Italic />
                                </ToggleGroupItem>
                                <ToggleGroupItem
                                    value="underline"
                                    aria-label="Underline"
                                >
                                    <Underline />
                                </ToggleGroupItem>
                            </ToggleGroup>
                        </div>

                        <Breadcrumb>
                            <BreadcrumbList>
                                <BreadcrumbItem>
                                    <BreadcrumbLink href={dashboard().url}>
                                        Dashboard
                                    </BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator />
                                <BreadcrumbItem>
                                    <BreadcrumbLink href="#">
                                        Settings
                                    </BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator />
                                <BreadcrumbItem>
                                    <BreadcrumbPage>
                                        Component showcase
                                    </BreadcrumbPage>
                                </BreadcrumbItem>
                            </BreadcrumbList>
                        </Breadcrumb>
                    </Section>

                    <Section
                        title="Data table"
                        description="Fully client-side demo of components/shared/data-table/* — the Users and Activity log pages use the same pieces server-driven."
                    >
                        <DataTableToolbar
                            search={search}
                            onSearchChange={(value) => {
                                setSearch(value);
                                setPagination((p) => ({ ...p, pageIndex: 0 }));
                            }}
                            searchPlaceholder="Search tasks..."
                            actions={
                                <Button
                                    size="sm"
                                    onClick={() =>
                                        toast.info('New task (demo)')
                                    }
                                >
                                    <Plus />
                                    New task
                                </Button>
                            }
                        />
                        <DataTable
                            columns={demoColumns}
                            data={pageData}
                            pageCount={pageCount}
                            sorting={sorting}
                            pagination={pagination}
                            onSortingChange={setSorting}
                            onPaginationChange={setPagination}
                            emptyMessage="No tasks match your search."
                        />
                        <DataTablePagination
                            meta={{
                                current_page: pagination.pageIndex + 1,
                                last_page: pageCount,
                                per_page: pagination.pageSize,
                                total: filteredSorted.length,
                            }}
                            onPageChange={(page) =>
                                setPagination((p) => ({
                                    ...p,
                                    pageIndex: page - 1,
                                }))
                            }
                            onPageSizeChange={(pageSize) =>
                                setPagination({ pageIndex: 0, pageSize })
                            }
                            pageSizeOptions={[3, 5, 10]}
                        />
                    </Section>

                    <Section title="Loading states">
                        <div className="flex flex-wrap items-center gap-6">
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-48" />
                                <Skeleton className="h-4 w-36" />
                                <Skeleton className="h-20 w-48" />
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <Spinner className="size-5" />
                                Loading...
                            </div>
                        </div>
                    </Section>

                    <Section
                        title="Permissions & toasts"
                        description="Can gates UI by the current user's permissions; toasts fire via Inertia::flash() or directly through sonner."
                    >
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm">
                                    Can component
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 text-sm">
                                <Can
                                    permission="users.view"
                                    fallback={
                                        <p className="text-muted-foreground">
                                            You do not have `users.view`.
                                        </p>
                                    }
                                >
                                    <p>✅ You can view users (`users.view`).</p>
                                </Can>
                                <Can
                                    permission="nothing.like.this"
                                    fallback={
                                        <p className="text-muted-foreground">
                                            🚫 Gated behind a permission nobody
                                            has — this is the fallback content.
                                        </p>
                                    }
                                >
                                    <p>You should never see this.</p>
                                </Can>
                                <p className="text-muted-foreground">
                                    can(&apos;users.delete&apos;):{' '}
                                    <Badge
                                        variant={
                                            can('users.delete')
                                                ? 'default'
                                                : 'outline'
                                        }
                                    >
                                        {String(can('users.delete'))}
                                    </Badge>
                                </p>
                            </CardContent>
                        </Card>

                        <div className="flex flex-wrap items-center gap-3">
                            <Button
                                variant="outline"
                                onClick={() =>
                                    toast.success('Saved successfully.')
                                }
                            >
                                Success toast
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => toast.error('Something failed.')}
                            >
                                Error toast
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() =>
                                    toast.warning('Careful with that.')
                                }
                            >
                                Warning toast
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => toast.info('Just so you know.')}
                            >
                                Info toast
                            </Button>
                        </div>
                    </Section>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
