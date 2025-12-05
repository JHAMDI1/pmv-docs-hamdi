'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
    LayoutDashboard,
    Search,
    Car,
    Package,
    Settings,
    Database,
    FileSearch,
    Activity,
    BarChart3,
    Upload
} from 'lucide-react';
import { useUserRole } from '@/lib/hooks/use-user-role';

interface NavItem {
    title: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    adminOnly?: boolean;
}

const navItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutDashboard,
    },
    {
        title: 'Recherche',
        href: '/search',
        icon: Search,
    },
    {
        title: 'Véhicules',
        href: '/vehicles',
        icon: Car,
    },
    {
        title: 'Articles',
        href: '/articles',
        icon: Package,
    },
    {
        title: 'Admin Dashboard',
        href: '/admin/dashboard',
        icon: BarChart3,
        adminOnly: true,
    },
    {
        title: 'Index Recherche',
        href: '/admin/search-index',
        icon: Database,
        adminOnly: true,
    },
    {
        title: 'Debug Recherche',
        href: '/admin/search-debug',
        icon: FileSearch,
        adminOnly: true,
    },
    {
        title: 'ETL Import',
        href: '/admin/etl',
        icon: Upload,
        adminOnly: true,
    },
    {
        title: 'Diagnostics',
        href: '/admin/diagnostics',
        icon: Activity,
        adminOnly: true,
    },
];

export function Sidebar() {
    const pathname = usePathname();
    const { canAccessAdmin } = useUserRole();

    const filteredItems = navItems.filter(item =>
        !item.adminOnly || canAccessAdmin
    );

    return (
        <aside className="hidden lg:flex w-64 flex-col border-r bg-muted/10 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
            <div className="p-4 space-y-1">
                <h2 className="mb-2 px-4 text-xs font-semibold tracking-tight text-muted-foreground uppercase">
                    Navigation
                </h2>
                {filteredItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                'flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-all hover:bg-accent hover:text-accent-foreground',
                                isActive
                                    ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground'
                                    : 'text-muted-foreground'
                            )}
                        >
                            <Icon className="h-4 w-4" />
                            {item.title}
                        </Link>
                    );
                })}
            </div>
        </aside>
    );
}
