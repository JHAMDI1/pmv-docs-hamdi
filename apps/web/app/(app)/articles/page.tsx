'use client';

import { useState } from 'react';
import { useSearch, useCategories } from '@/lib/api/search';
import { PageHeader } from '@/components/layout/page-header';
import { Container } from '@/components/layout/container';
import { Card } from '@workspace/ui/components/card';
import { Badge } from '@workspace/ui/components/badge';
import { Button } from '@workspace/ui/components/button';
import { Input } from '@workspace/ui/components/input';
import { LoadingSpinner } from '@/components/ui/loading-screen';
import { PaginationControls } from '@/components/ui/pagination-controls';
import { Search, Package, Filter } from 'lucide-react';
import Link from 'next/link';

export default function ArticlesPage() {
    const [query, setQuery] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState<string>();
    const [page, setPage] = useState(1);
    const pageSize = 24;

    const { data: categoriesData } = useCategories();
    const categories = categoriesData || [];

    // Only search when there's a query or category filter
    const shouldSearch = searchQuery.length >= 2 || categoryFilter;

    const { data: results, isLoading } = useSearch({
        q: searchQuery || '',
        category: categoryFilter,
        size: pageSize,
        from: (page - 1) * pageSize,
    });

    const hits = results?.hits?.hits || [];
    const total = results?.hits?.total?.value || 0;
    const totalPages = Math.ceil(total / pageSize);

    const handleSearch = () => {
        setSearchQuery(query);
        setPage(1);
    };

    return (
        <Container>
            <PageHeader
                title="Articles"
                description="Parcourez notre catalogue de pièces automobiles"
            />

            {/* Filters */}
            <Card className="p-4 mt-6">
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Rechercher par code ou nom..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            className="pl-9"
                        />
                    </div>
                    <div className="relative">
                        <Filter className="absolute left-3 top-3 h-4 w-4 text-muted-foreground pointer-events-none" />
                        <select
                            value={categoryFilter || ''}
                            onChange={(e) => {
                                setCategoryFilter(e.target.value || undefined);
                                setPage(1);
                            }}
                            className="h-10 w-full sm:w-[200px] pl-9 pr-3 rounded-md border border-input bg-background text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                        >
                            <option value="">Toutes catégories</option>
                            {categories.map((cat) => (
                                <option key={cat.name} value={cat.name}>
                                    {cat.name} ({cat.count.toLocaleString()})
                                </option>
                            ))}
                        </select>
                    </div>
                    <Button onClick={handleSearch}>Rechercher</Button>
                </div>
            </Card>

            {/* Results count */}
            <div className="flex items-center justify-between mt-6 mb-4">
                <p className="text-sm text-muted-foreground">
                    <span className="font-semibold text-foreground">{total.toLocaleString()}</span> articles trouvés
                </p>
                {(searchQuery || categoryFilter) && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                            setQuery('');
                            setSearchQuery('');
                            setCategoryFilter(undefined);
                            setPage(1);
                        }}
                    >
                        Effacer les filtres
                    </Button>
                )}
            </div>

            {/* Articles Grid */}
            {!shouldSearch ? (
                <Card className="p-12 text-center">
                    <Search className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="font-semibold text-lg mb-2">Recherchez des articles</h3>
                    <p className="text-muted-foreground">Entrez au moins 2 caractères ou sélectionnez une catégorie</p>
                </Card>
            ) : isLoading ? (
                <div className="flex justify-center py-12">
                    <LoadingSpinner size="lg" />
                </div>
            ) : hits.length === 0 ? (
                <Card className="p-12 text-center">
                    <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="font-semibold text-lg mb-2">Aucun article trouvé</h3>
                    <p className="text-muted-foreground">Essayez de modifier vos critères de recherche</p>
                </Card>
            ) : (
                <>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {hits.map((hit: any) => {
                            const article = hit._source;
                            return (
                                <Link key={hit._id} href={`/articles/${article.id}`}>
                                    <Card className="p-4 h-full hover:shadow-lg transition-all hover:border-primary/50 group">
                                        <div className="space-y-2">
                                            <div className="flex items-start justify-between">
                                                <Badge variant="outline" className="font-mono text-xs">
                                                    {article.code}
                                                </Badge>
                                                {article.supplierId && (
                                                    <Badge variant="secondary" className="text-xs">
                                                        #{article.supplierId}
                                                    </Badge>
                                                )}
                                            </div>
                                            <h3 className="font-semibold line-clamp-2 group-hover:text-primary transition-colors">
                                                {article.names?.fr || article.names?.en || article.code}
                                            </h3>
                                            {article.categories?.[0] && (
                                                <Badge variant="outline" className="text-xs">
                                                    {article.categories[0]}
                                                </Badge>
                                            )}
                                        </div>
                                    </Card>
                                </Link>
                            );
                        })}
                    </div>

                    {totalPages > 1 && (
                        <div className="mt-8">
                            <PaginationControls
                                currentPage={page}
                                totalPages={totalPages}
                                onPageChange={setPage}
                            />
                        </div>
                    )}
                </>
            )}
        </Container>
    );
}
