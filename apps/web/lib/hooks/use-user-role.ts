import { authClient } from '@/lib/auth/auth-client';

export function useUserRole() {
    const { data: session } = authClient.useSession();
    const role = session?.user?.role?.code;

    return {
        role,
        isAdmin: role === 'ADMIN' || role === 'SUPERADMIN',
        isSuperAdmin: role === 'SUPERADMIN',
        canAccessAdmin: role === 'ADMIN' || role === 'SUPERADMIN',
    };
}
