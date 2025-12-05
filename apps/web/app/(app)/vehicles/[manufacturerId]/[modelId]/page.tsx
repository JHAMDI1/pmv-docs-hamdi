'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@workspace/ui/components/card';
import { Badge } from '@workspace/ui/components/badge';
import { Button } from '@workspace/ui/components/button';
import { LoadingSpinner } from '@/components/ui/loading-screen';
import { PaginationControls } from '@/components/ui/pagination-controls';
import { ArrowLeft, Package, Calendar, Search } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

export default function VehicleModelDetailPage() {
    const params = useParams();
    const modelId = params.modelId as string;
    const [page, setPage] = useState(1);
    const pageSize = 20;

    // Fetch model details
    const { data: model, isLoading: modelLoading } = useQuery({
        queryKey: ['model', modelId],
        queryFn: async () => {
            const res = await fetch(`/api/model/${modelId}`);
            if (!res.ok) throw new Error('Failed to fetch model');
            return res.json();
        },
    });

    // Fetch compatible articles
    const { data: articlesData, isLoading: articlesLoading } = useQuery({
        queryKey: ['model-articles', modelId, page],
        queryFn: async () => {
            const res = await fetch(`/api/model/${modelId}/articles?page=${page}&limit=${pageSize}`);
            if (!res.ok) throw new Error('Failed to fetch articles');
            return res.json();
        },
    });

    if (modelLoading) {
        return <LoadingSpinner />;
    }

    if (!model) {
        return (
            <Container>
                <div className="text-center py-12">
                    <p className="text-muted-foreground">Modèle non trouvé</p>
                    <Link href="/vehicles">
                        <Button variant="outline" className="mt-4">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Retour aux véhicules
                        </Button>
                    </Link>
                </div>
            </Container>
        );
    }

    const totalArticles = articlesData?.total || 0;
    const articles = articlesData?.items || [];
    const totalPages = articlesData?.totalPages || 1;

    return (
        <Container>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <Link href="/vehicles">
                        <Button variant="ghost" size="sm">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Retour
                        </Button>
                    </Link>
                </div>

                <PageHeader
                    title={model.name}
                    description={`Modèle ${model.manufacturer?.name || 'Véhicule'}`}
                />

                {/* Model Info Card */}
                <Card className="p-6">
                    <div className="flex items-start justify-between">
                        <div className="space-y-2">
                            <h2 className="text-2xl font-bold">{model.manufacturer?.name}</h2>
                            <p className="text-xl text-muted-foreground">{model.name}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            {model.startYear && (
                                <Badge variant="secondary" className="flex items-center gap-1">
                                    <Calendar className="h-3 w-3" />
                                    {model.startYear} - {model.endYear || 'Présent'}
                                </Badge>
                            )}
                        </div>
                    </div>
                </Card>

                {/* Compatible Articles */}
                <Card className="p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h2 className="text-xl font-semibold flex items-center">
                                <Package className="mr-2 h-5 w-5" />
                                Articles Compatibles
                            </h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                {totalArticles.toLocaleString()} article{totalArticles > 1 ? 's' : ''} disponible{totalArticles > 1 ? 's' : ''}
                            </p>
                        </div>
                        <Link href={`/search?model=${modelId}`}>
                            <Button variant="outline" size="sm">
                                <Search className="mr-2 h-4 w-4" />
                                Rechercher dans ce modèle
                            </Button>
                        </Link>
                    </div>

                    {articlesLoading ? (
                        <div className="space-y-3">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <div key={i} className="h-20 bg-muted animate-pulse rounded-md" />
                            ))}
                        </div>
                    ) : articles.length === 0 ? (
                        <p className="text-center text-muted-foreground py-8">
                            Aucun article compatible trouvé
                        </p>
                    ) : (
                        <>
                            <div className="space-y-3">
                                {articles.map((article: any) => (
                                    <Link
                                        key={article.linkage_id}
                                        href={`/articles/${article.article_id}`}
                                        className="block"
                                    >
                                        <div className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex-1 space-y-1">
                                                    <div className="flex items-center gap-2">
                                                        <Badge variant="outline" className="font-mono text-xs">
                                                            {article.article_code}
                                                        </Badge>
                                                        {article.supplier_name && (
                                                            <Badge variant="secondary" className="text-xs">
                                                                {article.supplier_name}
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <p className="font-medium">{article.article_name}</p>
                                                    {article.category_name && (
                                                        <p className="text-sm text-muted-foreground">
                                                            {article.category_name}
                                                        </p>
                                                    )}
                                                </div>
                                                <Button variant="ghost" size="sm">
                                                    Voir détails
                                                </Button>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>

                            {totalPages > 1 && (
                                <div className="mt-6">
                                    <PaginationControls
                                        currentPage={page}
                                        totalPages={totalPages}
                                        onPageChange={setPage}
                                    />
                                </div>
                            )}
                        </>
                    )}
                </Card>
            </div>
        </Container>
    );
}
