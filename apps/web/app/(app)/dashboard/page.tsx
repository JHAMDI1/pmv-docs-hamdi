'use client';

import { authClient } from '@/lib/auth/auth-client';
import { PageHeader } from '@/components/layout/page-header';
import { Container } from '@/components/layout/container';
import { Card } from '@workspace/ui/components/card';
import { Button } from '@workspace/ui/components/button';
import { User, LogOut, Settings, Package, Car, Search, TrendingUp, BarChart3 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';

export default function DashboardPage() {
    const { data: session, isPending: sessionPending } = authClient.useSession();
    const router = useRouter();

    // Fetch stats from search API
    const { data: stats } = useQuery({
        queryKey: ['dashboard-stats'],
        queryFn: async () => {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/search?size=0`);
            if (!res.ok) return null;
            return res.json();
        },
    });

    if (sessionPending) {
        return (
            <Container>
                <div className="animate-pulse space-y-6 mt-8">
                    <div className="h-8 bg-muted rounded w-1/3"></div>
                    <div className="grid gap-6 md:grid-cols-3">
                        {[1, 2, 3].map(i => <div key={i} className="h-32 bg-muted rounded-lg" />)}
                    </div>
                </div>
            </Container>
        );
    }

    if (!session) {
        router.push('/login');
        return null;
    }

    const totalArticles = stats?.hits?.total?.value || 0;
    const categories = stats?.aggregations?.by_category?.buckets || [];
    const suppliers = stats?.aggregations?.by_supplier?.buckets || [];

    return (
        <Container>
            <PageHeader
                title="Tableau de bord"
                description={`Bienvenue, ${session.user?.firstName || session.user?.email}`}
            />

            {/* Quick Stats */}
            <div className="grid gap-4 md:grid-cols-4 mt-6">
                <Card className="p-6 bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-200/50">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                            <Package className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Articles</p>
                            <p className="text-2xl font-bold">{totalArticles.toLocaleString()}</p>
                        </div>
                    </div>
                </Card>

                <Card className="p-6 bg-gradient-to-br from-green-500/10 to-green-600/5 border-green-200/50">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                            <BarChart3 className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Catégories</p>
                            <p className="text-2xl font-bold">{categories.length}</p>
                        </div>
                    </div>
                </Card>

                <Card className="p-6 bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-purple-200/50">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                            <TrendingUp className="h-5 w-5 text-purple-600" />
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Fournisseurs</p>
                            <p className="text-2xl font-bold">{suppliers.length}</p>
                        </div>
                    </div>
                </Card>

                <Card className="p-6 bg-gradient-to-br from-orange-500/10 to-orange-600/5 border-orange-200/50">
                    <Link href="/vehicles" className="flex items-center gap-3 group">
                        <div className="h-10 w-10 rounded-lg bg-orange-500/20 flex items-center justify-center group-hover:bg-orange-500/30 transition-colors">
                            <Car className="h-5 w-5 text-orange-600" />
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Véhicules</p>
                            <p className="text-sm font-medium text-primary">Explorer →</p>
                        </div>
                    </Link>
                </Card>
            </div>

            {/* Quick Actions */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mt-6">
                <Card className="p-6">
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Search className="h-5 w-5 text-primary" />
                        Recherche rapide
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                        Recherchez des articles par code, nom ou numéro OE
                    </p>
                    <Link href="/search">
                        <Button className="w-full">
                            Ouvrir la recherche
                        </Button>
                    </Link>
                </Card>

                <Card className="p-6">
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Car className="h-5 w-5 text-primary" />
                        Par véhicule
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                        Trouvez des pièces compatibles avec votre véhicule
                    </p>
                    <Link href="/vehicles">
                        <Button variant="outline" className="w-full">
                            Parcourir les véhicules
                        </Button>
                    </Link>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                            <User className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                            <h3 className="font-semibold">Mon Profil</h3>
                            <p className="text-sm text-muted-foreground">{session.user?.email}</p>
                        </div>
                    </div>
                    <div className="space-y-2 text-sm mb-4">
                        <div className="flex justify-between py-1 border-b">
                            <span className="text-muted-foreground">Nom</span>
                            <span className="font-medium">{session.user?.firstName} {session.user?.lastName}</span>
                        </div>
                        <div className="flex justify-between py-1 border-b">
                            <span className="text-muted-foreground">Rôle</span>
                            <span className="font-medium">{session.user?.role?.name || 'Utilisateur'}</span>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="flex-1">
                            <Settings className="mr-2 h-4 w-4" />
                            Profil
                        </Button>
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => authClient.signOut()}
                        >
                            <LogOut className="h-4 w-4" />
                        </Button>
                    </div>
                </Card>
            </div>

            {/* Top Categories */}
            {categories.length > 0 && (
                <Card className="p-6 mt-6">
                    <h3 className="font-semibold mb-4">Top Catégories</h3>
                    <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                        {categories.slice(0, 10).map((cat: { key: string; doc_count: number }) => (
                            <Link
                                key={cat.key}
                                href={`/search?category=${encodeURIComponent(cat.key)}`}
                                className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                            >
                                <span className="text-sm font-medium truncate">{cat.key}</span>
                                <span className="text-xs text-muted-foreground ml-2">
                                    {cat.doc_count.toLocaleString()}
                                </span>
                            </Link>
                        ))}
                    </div>
                </Card>
            )}
        </Container>
    );
}
