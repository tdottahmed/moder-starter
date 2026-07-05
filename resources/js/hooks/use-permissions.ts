import { usePage } from '@inertiajs/react';

export function usePermissions() {
    const { auth } = usePage().props;

    const can = (permission: string): boolean =>
        auth.permissions.includes(permission);

    const canAny = (permissions: string[]): boolean =>
        permissions.some((permission) => can(permission));

    const hasRole = (role: string): boolean => auth.roles.includes(role);

    return { can, canAny, hasRole };
}
