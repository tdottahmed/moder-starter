import type { ReactNode } from 'react';
import { usePermissions } from '@/hooks/use-permissions';

type CanProps = {
    permission?: string;
    role?: string;
    fallback?: ReactNode;
    children: ReactNode;
};

export function Can({ permission, role, fallback = null, children }: CanProps) {
    const { can, hasRole } = usePermissions();

    if (permission && !can(permission)) {
        return fallback;
    }

    if (role && !hasRole(role)) {
        return fallback;
    }

    return children;
}
