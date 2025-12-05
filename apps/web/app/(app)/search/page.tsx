'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useSearch, useCategories, CategoryWithCount } from '@/lib/api/search';
import { useSearchSuggestions } from '@/lib/api/search';
import { useSuppliers } from '@/lib/api/articles';
import { useDebounce } from '@/lib/hooks/use-debounce';
import { PageHeader } from '@/components/layout/page-header';
import { Container } from '@/components/layout/container';
import { Input } from '@workspace/ui/components/input';
import { Button } from '@workspace/ui/components/button';
import { Card } from '@workspace/ui/components/card';
import { Badge } from '@workspace/ui/components/badge';
import { LoadingSpinner } from '@/components/ui/loading-screen';
import { EmptyState } from '@/components/ui/empty-state';
import { VehicleSelector } from '@/components/search/vehicle-selector';
import { SearchTabs } from '@/components/search/search-tabs';
import { PaginationControls } from '@/components/ui/pagination-controls';
import { Search, Filter, X } from 'lucide-react';
import Link from 'next/link';

export default function SearchPage() {
    const searchParams = useSearchParams();

    // Read initial values from URL
    const initialQuery = searchParams.get('q') || '';
    const initialCategory = searchParams.get('category') || undefined;
    const initialSupplier = searchParams.get('supplier') ? Number(searchParams.get('supplier')) : undefined;
    const initialModel = searchParams.get('model') ? Number(searchParams.get('model')) : undefined;
    const initialManufacturer = searchParams.get('manufacturer') ? Number(searchParams.get('manufacturer')) : undefined;
    const initialPage = searchParams.get('page') ? Number(searchParams.get('page')) : 1;

    const [query, setQuery] = useState(initialQuery);
    const [activeQuery, setActiveQuery] = useState(initialQuery);
    const [supplierId, setSupplierId] = useState<number | undefined>(initialSupplier);
    const [categoryFilter, setCategoryFilter] = useState<string | undefined>(initialCategory);
    const [modelId, setModelId] = useState<number | undefined>(initialModel);
    const [manufacturerId, setManufacturerId] = useState<number | undefined>(initialManufacturer);
    const [showFilters, setShowFilters] = useState(false);
    const [page, setPage] = useState(initialPage);
    const pageSize = 20;

    const debouncedQuery = useDebounce(query, 300);


    // Fetch filter options
    const { data: suppliersResponse } = useSuppliers();
    const suppliers = suppliersResponse || [];

    // Fetch available categories (for dropdown)
    const { data: availableCategories } = useCategories();

    const { data: suggestions } = useSearchSuggestions(debouncedQuery);
    const { data: results, isLoading } = useSearch({
        q: activeQuery,
        supplierId,
        category: categoryFilter,
        modelId,
        manufacturerId,
        size: pageSize,
        from: (page - 1) * pageSize,
    });

    const handleSearch = () => {
        setActiveQuery(query);
        setPage(1); // Reset to first page on new search
    };

    const clearFilters = () => {
        setSupplierId(undefined);
        setCategoryFilter(undefined);
        setModelId(undefined);
        setManufacturerId(undefined);
        setPage(1);
    };

    const hasActiveFilters = supplierId || categoryFilter || modelId || manufacturerId;

    // Elasticsearch returns hits.hits structure
    const hits = results?.hits?.hits || [];
    const totalHits = results?.hits?.total?.value || 0;
    const took = results?.took || 0;

    // Extract unique categories from aggregations
    const categories = results?.aggregations?.by_category?.buckets?.map((b: any) => b.key) || [];

    const [selectedVehicle, setSelectedVehicle] = useState<{ manufacturer: any, model: any, engine: any } | null>(null);

    // Update filters when vehicle is selected
    const handleVehicleSelect = (vehicle: { manufacturer: any, model: any, engine: any }) => {
        setSelectedVehicle(vehicle);
        setModelId(vehicle.model.id);
        setPage(1);
    };

    // Sync filters to URL
    const router = useRouter();
    useEffect(() => {
        const params = new URLSearchParams();
        if (activeQuery) params.set('q', activeQuery);
        if (categoryFilter) params.set('category', categoryFilter);
        if (supplierId) params.set('supplier', supplierId.toString());
        if (modelId) params.set('model', modelId.toString());
        if (manufacturerId) params.set('manufacturer', manufacturerId.toString());
        if (page > 1) params.set('page', page.toString());

        const newUrl = params.toString() ? `/search?${params.toString()}` : '/search';
        router.replace(newUrl, { scroll: false });
    }, [activeQuery, categoryFilter, supplierId, modelId, manufacturerId, page, router]);

    return (
        <Container>
            <div className="flex flex-col min-h-[calc(100vh-200px)]">
                <PageHeader
                    title="Recherche d'Articles"
                    description="Recherchez parmi 6.7M de pièces automobiles"
                />

                <div className="mt-8 space-y-6">
                    {/* Search Tabs Interface */}
                    <SearchTabs
                        initialQuery={initialQuery}
                        onSearch={(q) => {
                            setQuery(q);
                            setActiveQuery(q);
                            setPage(1);
                            // Clear vehicle filters when searching by text
                            setModelId(undefined);
                            setManufacturerId(undefined);
                            setSelectedVehicle(null);
                        }}
                        onVehicleSelect={(vehicle) => {
                            handleVehicleSelect(vehicle);
                            // Clear text query when selecting vehicle
                            setQuery('');
                            setActiveQuery('');
                        }}
                    />

                    {/* Filters Toggle Button (only show if we have results or active filters) */}
                    {(hits.length > 0 || hasActiveFilters) && (
                        <div className="flex justify-center">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setShowFilters(!showFilters)}
                                className="mt-4"
                            >
                                <Filter className="mr-2 h-4 w-4" />
                                {showFilters ? 'Masquer les filtres' : 'Afficher les filtres avancés'}
                            </Button>
                        </div>
                    )}

                    {/* Suggestions */}
                    {suggestions && suggestions.suggestions.length > 0 && !activeQuery && (
                        <div className="mt-3 max-w-3xl mx-auto flex flex-wrap gap-2 justify-center">
                            {suggestions.suggestions.slice(0, 5).map((suggestion, idx) => (
                                <Badge
                                    key={idx}
                                    variant="secondary"
                                    className="cursor-pointer hover:bg-primary/10 px-3 py-1 text-sm font-normal"
                                    onClick={() => {
                                        setQuery(suggestion.text);
                                        setActiveQuery(suggestion.text);
                                    }}
                                >
                                    {suggestion.text}
                                </Badge>
                            ))}
                        </div>
                    )}

                    {/* Filters Panel */}
                    {showFilters && (
                        <div className="mt-6 max-w-4xl mx-auto">
                            <Card className="p-6 shadow-md border-muted/40">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="font-semibold text-lg">Filtres avancés</h3>
                                    {hasActiveFilters && (
                                        <Button variant="ghost" size="sm" onClick={clearFilters} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                                            <X className="mr-1 h-4 w-4" />
                                            Tout effacer
                                        </Button>
                                    )}
                                </div>

                                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                                    {/* Supplier Filter */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Fournisseur</label>
                                        <select
                                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20"
                                            value={supplierId || ''}
                                            onChange={(e) => setSupplierId(e.target.value ? Number(e.target.value) : undefined)}
                                        >
                                            <option value="">Tous les fournisseurs</option>
                                            {suppliers?.map((supplier: { id: number; name: string }) => (
                                                <option key={supplier.id} value={supplier.id}>
                                                    {supplier.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Category Filter */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Catégorie</label>
                                        <select
                                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20"
                                            value={categoryFilter || ''}
                                            onChange={(e) => setCategoryFilter(e.target.value || undefined)}
                                        >
                                            <option value="">Toutes les catégories</option>
                                            {availableCategories?.map((cat: CategoryWithCount) => (
                                                <option key={cat.name} value={cat.name}>
                                                    {cat.name} ({cat.count.toLocaleString()})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    )}
                </div>

                {/* Selected Vehicle Badge */}
                {selectedVehicle && (
                    <div className="max-w-4xl mx-auto mt-4">
                        <Badge variant="secondary" className="px-4 py-2">
                            🚗 {selectedVehicle.manufacturer?.name} {selectedVehicle.model?.name}
                            {selectedVehicle.engine && ` - ${selectedVehicle.engine.name}`}
                        </Badge>
                    </div>
                )}

                {/* Results Section */}
                <div className="mt-10 flex-1">
                    {isLoading && (
                        <div className="flex flex-col items-center justify-center py-20 space-y-4">
                            <LoadingSpinner size="lg" />
                            <p className="text-muted-foreground animate-pulse">Recherche en cours...</p>
                        </div>
                    )}

                    {!isLoading && hits.length > 0 && (
                        <div className="max-w-5xl mx-auto">
                            <div className="mb-6 flex items-center justify-between border-b pb-4">
                                <h2 className="text-xl font-semibold">Résultats ({totalHits.toLocaleString()})</h2>
                                <span className="text-sm text-muted-foreground bg-muted px-2 py-1 rounded">
                                    {took} ms
                                </span>
                            </div>

                            <div className="grid gap-4">
                                {hits.map((hit: any) => {
                                    const article = hit._source;
                                    return (
                                        <Card key={hit._id} className="p-0 hover:shadow-md transition-all border-muted/60 overflow-hidden group">
                                            <div className="flex flex-col sm:flex-row">
                                                <div className="p-5 flex-1">
                                                    <div className="flex items-start justify-between mb-2">
                                                        <div>
                                                            <Link href={`/articles/${article.id}`} className="group-hover:text-primary transition-colors">
                                                                <h3 className="font-bold text-lg">
                                                                    {article.names?.fr || article.names?.en || 'Article'} - {article.code}
                                                                </h3>
                                                            </Link>
                                                            <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                                                                <span>{suppliers?.find((s: any) => s.id === article.supplierId)?.name || `Fournisseur #${article.supplierId}`}</span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-wrap gap-2 mt-4">
                                                        {article.categories?.map((cat: string, idx: number) => (
                                                            <Badge key={idx} variant="outline" className="bg-background">
                                                                {cat}
                                                            </Badge>
                                                        ))}
                                                        {article.vehicleModelIds && article.vehicleModelIds.length > 0 && (
                                                            <Badge variant="secondary" className="flex items-center gap-1">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                                                {article.vehicleModelIds.length} véhicules
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="bg-muted/30 p-5 flex items-center justify-center sm:w-48 border-t sm:border-t-0 sm:border-l">
                                                    <Link href={`/articles/${article.id}`} className="w-full">
                                                        <Button variant="outline" className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                                            Voir détails
                                                        </Button>
                                                    </Link>
                                                </div>
                                            </div>
                                        </Card>
                                    );
                                })}
                            </div>

                            {/* Pagination */}
                            {totalHits > pageSize && (
                                <PaginationControls
                                    currentPage={page}
                                    totalPages={Math.ceil(totalHits / pageSize)}
                                    onPageChange={(newPage) => setPage(newPage)}
                                    className="mt-8"
                                />
                            )}
                        </div>
                    )}

                    {!isLoading && activeQuery && hits.length === 0 && (
                        <div className="max-w-md mx-auto mt-10">
                            <EmptyState
                                title="Aucun résultat"
                                description="Nous n'avons trouvé aucun article correspondant à votre recherche. Essayez d'autres mots-clés ou vérifiez l'orthographe."
                            />
                        </div>
                    )}

                    {!activeQuery && !hasActiveFilters && (
                        <div className="text-center py-20 opacity-50">
                            <Search className="h-16 w-16 mx-auto mb-4 text-muted-foreground/30" />
                            <p className="text-lg text-muted-foreground">Commencez par saisir une référence ou un nom de pièce</p>
                        </div>
                    )}
                </div>
            </div>
        </Container>
    );
}
