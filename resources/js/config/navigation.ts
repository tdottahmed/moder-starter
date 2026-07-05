import { History, LayoutGrid, Users } from 'lucide-react';
import ActivityLogController from '@/actions/App/Http/Controllers/ActivityLogController';
import UserController from '@/actions/App/Http/Controllers/UserController';
import { dashboard } from '@/routes';
import { edit as editAppearance } from '@/routes/appearance';
import { edit as editProfile } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import type { NavItem } from '@/types';

/**
 * Single source of truth for primary navigation, consumed by both the
 * sidebar (`AppSidebar`) and the command palette (`GlobalSearch`) so a new
 * module only needs to be added here once.
 */
export const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'Users',
        href: UserController.index.url(),
        icon: Users,
        permission: 'users.view',
    },
    {
        title: 'Activity log',
        href: ActivityLogController.index.url(),
        icon: History,
        permission: 'activity-log.view',
    },
];

export const settingsNavItems: NavItem[] = [
    { title: 'Profile', href: editProfile() },
    { title: 'Security', href: editSecurity() },
    { title: 'Appearance', href: editAppearance() },
];
