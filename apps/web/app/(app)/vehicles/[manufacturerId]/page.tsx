'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@workspace/ui/components/card';
import { Button } from '@workspace/ui/components/button';
import { LoadingSpinner } from '@/components/ui/loading-screen';
import { ArrowLeft, Car, Search } from 'lucide-react';
import Link from 'next/link';

export default function ManufacturerModelsPage() {
    const params = useParams();
    const manufacturerId = params.manufacturerId as string;

    // Fetch manufacturer details
    const { data: manufacturer, isLoading: manufacturerLoading } = useQuery({
        queryKey: ['manufacturer', manufacturerId],
        queryFn: async () => {
            const res = await fetch(`/api/manufacturer/${manufacturerId}`);
            if (!res.ok) throw new Error('Failed to fetch manufacturer');
            return res.json();
        },
    });

    // Fetch models for this manufacturer
    const { data: modelsData, isLoading: modelsLoading } = useQuery({
        queryKey: ['manufacturer-models', manufacturerId],
        queryFn: async () => {
            const res = await fetch(`/api/model?manufacturerId=${manufacturerId}`);
            if (!res.ok) throw new Error('Failed to fetch models');
            return res.json();
        },
    });

    if (manufacturerLoading || modelsLoading) {
        return <LoadingSpinner />;
    }

    if (!manufacturer) {
        return (
            <Container>
                <div className="text-center py-12">
                    <p className="text-muted-foreground">Constructeur non trouvé</p>
                    <Link href="/vehicles">
                        <Button variant="outline" className="mt-4">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Retour aux constructeurs
                        </Button>
                    </Link>
                </div>
            </Container>
        );
    }

    const models = Array.isArray(modelsData) ? modelsData : modelsData?.items || [];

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
                    <Link href={`/search?manufacturer=${manufacturerId}`}>
                        <Button variant="outline" size="sm">
                            <Search className="mr-2 h-4 w-4" />
                            Rechercher des pièces {manufacturer.name}
                        </Button>
                    </Link>
                </div>

                <PageHeader
                    title={manufacturer.name}
                    description={`${models.length} modèle${models.length > 1 ? 's' : ''} disponible${models.length > 1 ? 's' : ''}`}
                />

                {/* Models Grid */}
                {models.length === 0 ? (
                    <Card className="p-12">
                        <p className="text-center text-muted-foreground">
                            Aucun modèle disponible pour ce constructeur
                        </p>
                    </Card>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {models.map((model: any) => (
                            <Link
                                key={model.id}
                                href={`/vehicles/${manufacturerId}/${model.id}`}
                            >
                                <Card className="p-4 hover:bg-muted/50 hover:shadow-md transition-all cursor-pointer h-full">
                                    <div className="flex flex-col items-center text-center space-y-3">
                                        <div className="h-12 w-12 bg-muted/30 rounded-full flex items-center justify-center">
                                            <Car className="h-6 w-6 text-muted-foreground" />
                                        </div>
                                        <div className="space-y-1">
                                            <h3 className="font-semibold leading-tight">{model.name}</h3>
                                            {(model.startYear || model.endYear) && (
                                                <p className="text-xs text-muted-foreground">
                                                    {model.startYear || '?'} - {model.endYear || 'Présent'}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </Card>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </Container>
    );
}
