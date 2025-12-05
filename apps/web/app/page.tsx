'use client';

import Link from 'next/link';
import { Button } from '@workspace/ui/components/button';
import { Input } from '@workspace/ui/components/input';
import { Search, Package, Shield, Truck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { authClient } from '@/lib/auth/auth-client';

export default function LandingPage() {
  const [query, setQuery] = useState('');
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query)}`);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-primary/10 to-background py-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            Trouvez la pièce exacte <br />
            <span className="text-primary">pour votre véhicule</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Accédez à plus de 6 millions de références de pièces automobiles.
            Recherche rapide, données techniques précises et compatibilité garantie.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto mb-12">
            <div className="relative flex items-center">
              <Search className="absolute left-4 h-5 w-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Rechercher une référence (ex: 300.0217), un nom de pièce..."
                className="pl-12 pr-32 h-14 text-lg rounded-full shadow-lg border-primary/20 focus-visible:ring-primary"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <Button
                type="submit"
                size="lg"
                className="absolute right-1.5 rounded-full px-8"
              >
                Rechercher
              </Button>
            </div>
          </form>

          {/* CTA Buttons */}
          {!session && (
            <div className="flex justify-center gap-4">
              <Link href="/register">
                <Button size="lg" variant="default">Créer un compte gratuit</Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline">Se connecter</Button>
              </Link>
            </div>
          )}
          {session && (
            <div className="flex justify-center gap-4">
              <Link href="/dashboard">
                <Button size="lg" variant="default">Accéder à mon tableau de bord</Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center p-6 bg-background rounded-xl shadow-sm border">
              <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <Package className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Catalogue Immense</h3>
              <p className="text-muted-foreground">
                Plus de 6.7 millions d'articles indexés et mis à jour régulièrement.
              </p>
            </div>
            <div className="flex flex-col items-center text-center p-6 bg-background rounded-xl shadow-sm border">
              <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Données Fiables</h3>
              <p className="text-muted-foreground">
                Informations techniques standardisées et vérifiées par les fabricants.
              </p>
            </div>
            <div className="flex flex-col items-center text-center p-6 bg-background rounded-xl shadow-sm border">
              <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <Truck className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Compatibilité</h3>
              <p className="text-muted-foreground">
                Vérifiez instantanément la compatibilité des pièces avec les véhicules.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}