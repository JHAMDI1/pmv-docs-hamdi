'use client';

import { useParams } from 'next/navigation';
import { useArticle } from '@/lib/api/articles';
import { PageHeader } from '@/components/layout/page-header';
import { Container } from '@/components/layout/container';
import { LoadingSpinner } from '@/components/ui/loading-screen';
import { Card } from '@workspace/ui/components/card';
import { Badge } from '@workspace/ui/components/badge';
import { Button } from '@workspace/ui/components/button';
import { ArrowLeft, Package, Truck, Info } from 'lucide-react';
import Link from 'next/link';
import { CompatibleVehiclesList } from '@/components/article/compatible-vehicles-list';

export default function ArticleDetailPage() {
    const params = useParams();
    const id = params.id as string;
    const { data: article, isLoading, error } = useArticle(id);

    if (isLoading) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    if (error || !article) {
        return (
            <Container>
                <div className="py-12 text-center">
                    <h2 className="text-2xl font-bold text-destructive">Article non trouvé</h2>
                    <p className="text-muted-foreground mt-2">Impossible de charger les détails de cet article.</p>
                    <Link href="/search">
                        <Button variant="outline" className="mt-4">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Retour à la recherche
                        </Button>
                    </Link>
                </div>
            </Container>
        );
    }

    return (
        <Container>
            <div className="mb-6">
                <Link href="/search" className="text-sm text-muted-foreground hover:text-primary flex items-center mb-4">
                    <ArrowLeft className="mr-1 h-3 w-3" />
                    Retour aux résultats
                </Link>

                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline">{article.supplier?.name || 'Fournisseur inconnu'}</Badge>
                            {article.articleCategory && (
                                <Badge>{article.articleCategory.label || article.articleCategory.name}</Badge>
                            )}
                        </div>
                        <h1 className="text-3xl font-bold">{article.name || `Article ${article.code}`}</h1>
                        <p className="text-xl text-muted-foreground mt-1">Code: {article.code}</p>
                    </div>
                    {/* Placeholder for Add to Cart or similar actions */}
                    {/* <Button>Ajouter au panier</Button> */}
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                {/* Main Info & Specs */}
                <div className="md:col-span-2 space-y-6">
                    <Card className="p-6">
                        <h2 className="text-xl font-semibold mb-4 flex items-center">
                            <Info className="mr-2 h-5 w-5" />
                            Spécifications Techniques
                        </h2>

                        {article.specifications?.tecdoc ? (
                            <div className="space-y-4">
                                {/* Description */}
                                {article.specifications.tecdoc.normalizedDescription && (
                                    <div className="border-b pb-3">
                                        <span className="text-sm text-muted-foreground block">Description</span>
                                        <span className="font-medium text-lg">{article.specifications.tecdoc.normalizedDescription}</span>
                                    </div>
                                )}

                                {/* Vehicle Types */}
                                <div className="flex flex-wrap gap-2">
                                    {article.specifications.tecdoc.hasPassengerCar && (
                                        <Badge variant="secondary">Véhicule particulier</Badge>
                                    )}
                                    {article.specifications.tecdoc.hasCommercialVehicle && (
                                        <Badge variant="secondary">Véhicule utilitaire</Badge>
                                    )}
                                    {article.specifications.tecdoc.hasMotorbike && (
                                        <Badge variant="secondary">Moto</Badge>
                                    )}
                                </div>

                                {/* Packaging Info */}
                                <div className="grid gap-3 sm:grid-cols-2">
                                    {article.specifications.tecdoc.packingUnit && (
                                        <div className="border-b pb-2">
                                            <span className="text-sm text-muted-foreground block">Unité d'emballage</span>
                                            <span className="font-medium">{article.specifications.tecdoc.packingUnit}</span>
                                        </div>
                                    )}
                                    {article.specifications.tecdoc.quantityPerPackingUnit && (
                                        <div className="border-b pb-2">
                                            <span className="text-sm text-muted-foreground block">Quantité par unité</span>
                                            <span className="font-medium">{article.specifications.tecdoc.quantityPerPackingUnit}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <p className="text-muted-foreground">Aucune spécification technique disponible.</p>
                        )}
                    </Card>

                    {/* OE Numbers */}
                    {article.specifications?.references?.oeNumbers && article.specifications.references.oeNumbers.length > 0 && (
                        <Card className="p-6">
                            <h2 className="text-xl font-semibold mb-4">Références OE (Équipementier d'Origine)</h2>
                            <p className="text-sm text-muted-foreground mb-3">Cliquez sur un numéro pour rechercher des articles compatibles</p>
                            <div className="flex flex-wrap gap-2">
                                {article.specifications.references.oeNumbers.map((oe: any, idx: number) => (
                                    <Link key={idx} href={`/search?q=${encodeURIComponent(oe.number)}`}>
                                        <Badge variant="outline" className="text-sm font-mono cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors">
                                            {oe.number}
                                        </Badge>
                                    </Link>
                                ))}
                            </div>
                        </Card>
                    )}

                    {/* EAN Numbers */}
                    {article.specifications?.references?.eaNumbers && article.specifications.references.eaNumbers.length > 0 && (
                        <Card className="p-6">
                            <h2 className="text-xl font-semibold mb-4">Codes EAN / Barcode</h2>
                            <div className="flex flex-wrap gap-2">
                                {article.specifications.references.eaNumbers.map((ean: string, idx: number) => (
                                    <Link key={idx} href={`/search?q=${encodeURIComponent(ean)}`}>
                                        <Badge variant="secondary" className="text-sm font-mono cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors">
                                            {ean}
                                        </Badge>
                                    </Link>
                                ))}
                            </div>
                        </Card>
                    )}

                    {/* Search Similar Articles */}
                    {article.specifications?.tecdoc?.normalizedDescription && (
                        <Card className="p-6 bg-muted/30">
                            <h2 className="text-xl font-semibold mb-3">Articles Similaires</h2>
                            <p className="text-sm text-muted-foreground mb-4">
                                Trouvez d'autres articles de la même catégorie
                            </p>
                            <Link href={`/search?category=${encodeURIComponent(article.specifications.tecdoc.normalizedDescription)}`}>
                                <Button className="w-full">
                                    Voir tous les "{article.specifications.tecdoc.normalizedDescription}"
                                </Button>
                            </Link>
                        </Card>
                    )}
                </div>

                {/* Sidebar: Vehicles & Meta */}
                <div className="space-y-6">
                    <Card className="p-6">
                        <h2 className="text-lg font-semibold mb-4 flex items-center">
                            <Truck className="mr-2 h-5 w-5" />
                            Compatibilité
                        </h2>
                        <p className="text-sm text-muted-foreground mb-4">
                            Cet article est compatible avec les véhicules suivants :
                        </p>
                        <CompatibleVehiclesList articleId={article.id} />
                    </Card>

                    <Card className="p-6">
                        <h2 className="text-lg font-semibold mb-4 flex items-center">
                            <Package className="mr-2 h-5 w-5" />
                            Informations Logistiques
                        </h2>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">ID Interne</span>
                                <span>{article.id}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Langue</span>
                                <span>{article.languageId === 1 ? 'Français' : 'Autre'}</span>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </Container>
    );
}
