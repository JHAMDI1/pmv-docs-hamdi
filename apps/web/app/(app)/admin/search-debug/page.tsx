'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/layout/page-header';
import { Container } from '@/components/layout/container';
import { Card } from '@workspace/ui/components/card';
import { Button } from '@workspace/ui/components/button';
import { Badge } from '@workspace/ui/components/badge';
import { Alert, AlertDescription, AlertTitle } from '@workspace/ui/components/alert';
import { RefreshCw, Database, AlertTriangle, CheckCircle } from 'lucide-react';
import { authClient } from '@/lib/auth/auth-client';
import { useUserRole } from '@/lib/hooks/use-user-role';

export default function SearchDebugPage() {
    const { canAccessAdmin } = useUserRole();
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState<string | null>(null);

    // This would ideally fetch real stats from backend
    const stats = {
        indexName: 'articles_v2',
        alias: 'articles_current',
        docCount: '6.7M',
        status: 'green'
    };

    const handleReindex = async () => {
        if (!confirm('Êtes-vous sûr de vouloir lancer une réindexation ? Cela peut prendre du temps.')) return;

        setIsLoading(true);
        setStatus('Lancement de l\'indexation...');

        try {
            // Call your backend endpoint here
            // const res = await fetch('/api/search/ensure-index', { method: 'POST' });
            await new Promise(resolve => setTimeout(resolve, 2000)); // Mock delay
            setStatus('Indexation lancée en arrière-plan !');
        } catch (error) {
            setStatus('Erreur lors du lancement.');
        } finally {
            setIsLoading(false);
        }
    };

    if (!canAccessAdmin) {
        return (
            <Container>
                <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Accès refusé</AlertTitle>
                    <AlertDescription>
                        Vous n'avez pas les droits nécessaires pour accéder à cette page.
                    </AlertDescription>
                </Alert>
            </Container>
        );
    }

    return (
        <Container>
            <PageHeader
                title="Administration Recherche"
                description="Gestion de l'index Elasticsearch et débogage"
            />

            <div className="grid gap-6 mt-6">
                <Card className="p-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                        <Database className="mr-2 h-5 w-5" />
                        État de l'index
                    </h3>

                    <div className="grid sm:grid-cols-2 gap-4">
                        <div className="p-4 bg-muted rounded-lg">
                            <div className="text-sm text-muted-foreground">Index Actuel</div>
                            <div className="font-mono text-lg font-medium">{stats.indexName}</div>
                        </div>
                        <div className="p-4 bg-muted rounded-lg">
                            <div className="text-sm text-muted-foreground">Alias</div>
                            <div className="font-mono text-lg font-medium">{stats.alias}</div>
                        </div>
                        <div className="p-4 bg-muted rounded-lg">
                            <div className="text-sm text-muted-foreground">Documents</div>
                            <div className="text-2xl font-bold">{stats.docCount}</div>
                        </div>
                        <div className="p-4 bg-muted rounded-lg">
                            <div className="text-sm text-muted-foreground">Santé</div>
                            <div className="flex items-center mt-1">
                                <div className="h-3 w-3 rounded-full bg-green-500 mr-2" />
                                <span className="font-medium uppercase">{stats.status}</span>
                            </div>
                        </div>
                    </div>
                </Card>

                <Card className="p-6 border-destructive/20">
                    <h3 className="text-lg font-semibold mb-4 text-destructive flex items-center">
                        <AlertTriangle className="mr-2 h-5 w-5" />
                        Actions Sensibles
                    </h3>

                    <div className="flex flex-col sm:flex-row gap-4 items-center justify-between p-4 border border-destructive/20 rounded-lg bg-destructive/5">
                        <div>
                            <h4 className="font-medium">Réindexation Complète</h4>
                            <p className="text-sm text-muted-foreground">
                                Lance le processus d'indexation pour synchroniser PostgreSQL vers Elasticsearch.
                            </p>
                        </div>
                        <Button
                            variant="destructive"
                            onClick={handleReindex}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <RefreshCw className="mr-2 h-4 w-4" />
                            )}
                            Lancer l'indexation
                        </Button>
                    </div>

                    {status && (
                        <div className="mt-4 p-3 bg-muted rounded text-sm flex items-center">
                            <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                            {status}
                        </div>
                    )}
                </Card>
            </div>
        </Container>
    );
}
