'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PMVDocsLogo } from '@/components/brand/logo';
import { NavbarSearch } from '@/components/layout/navbar-search';
import { Button } from '@workspace/ui/components/button';
import { Sun, Moon, Menu } from 'lucide-react';
import { useTheme } from 'next-themes';
import { authClient } from '@/lib/auth/auth-client';
import { useUserRole } from '@/lib/hooks/use-user-role';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@workspace/ui/components/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { Sheet, SheetContent, SheetTrigger } from '@workspace/ui/components/sheet';

export function Navbar() {
    const pathname = usePathname();
    const { theme, setTheme } = useTheme();
    const { data: session } = authClient.useSession();
    const { canAccessAdmin } = useUserRole();
    const [mounted, setMounted] = useState(false);

    // Avoid hydration mismatch with theme
    useEffect(() => {
        setMounted(true);
    }, []);

    const handleSignOut = async () => {
        await authClient.signOut();
        window.location.href = '/login';
    };

    return (
        <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-16 items-center gap-4 px-4">
                {/* Logo */}
                <Link href="/dashboard" className="flex items-center gap-2">
                    <PMVDocsLogo className="h-8 w-8" />
                    <span className="hidden font-bold sm:inline-block text-primary">
                        PMV-Docs
                    </span>
                </Link>

                {/* Search Bar */}

                {/* Right Section */}
                <div className="flex items-center gap-2">
                    {/* Dark Mode Toggle */}
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                        suppressHydrationWarning
                    >
                        {mounted ? (
                            theme === 'dark' ? (
                                <Sun className="h-5 w-5" />
                            ) : (
                                <Moon className="h-5 w-5" />
                            )
                        ) : (
                            <div className="h-5 w-5" />
                        )}
                    </Button>

                    {/* User Menu */}
                    {session ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="relative h-8 flex items-center gap-2 rounded-full">
                                    <Avatar className="h-8 w-8">
                                        <AvatarFallback>
                                            {session.user.firstName?.charAt(0).toUpperCase()}
                                            {session.user.lastName?.charAt(0).toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <span className="hidden md:inline-block font-medium text-sm">
                                        {session.user.firstName} {session.user.lastName}
                                    </span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56" align="end" forceMount>
                                <DropdownMenuLabel className="font-normal">
                                    <div className="flex flex-col space-y-1">
                                        <p className="text-sm font-medium leading-none">
                                            {session.user.firstName} {session.user.lastName}
                                        </p>
                                        <p className="text-xs leading-none text-muted-foreground">
                                            {session.user.email}
                                        </p>
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem asChild>
                                    <Link href="/dashboard">Dashboard</Link>
                                </DropdownMenuItem>
                                {canAccessAdmin && (
                                    <DropdownMenuItem asChild>
                                        <Link href="/admin/search-debug">Admin Search</Link>
                                    </DropdownMenuItem>
                                )}
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={handleSignOut}>
                                    Se déconnecter
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : (
                        <Button asChild variant="default" size="sm">
                            <Link href="/login">Se connecter</Link>
                        </Button>
                    )}
                </div>
            </div>
        </nav>
    );
}
