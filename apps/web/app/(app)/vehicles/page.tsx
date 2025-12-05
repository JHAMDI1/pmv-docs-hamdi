'use client';

import { useManufacturers } from '@/lib/api/vehicles';
import { PageHeader } from '@/components/layout/page-header';
import { Container } from '@/components/layout/container';
import { Card } from '@workspace/ui/components/card';
import { LoadingSpinner } from '@/components/ui/loading-screen';
import { Input } from '@workspace/ui/components/input';
import { PaginationControls } from '@/components/ui/pagination-controls';
import { Search, Car } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import type { Manufacturer } from '@/lib/types/vehicle';

export default function VehiclesPage() {
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const pageSize = 20;

    const { data: response, isLoading } = useManufacturers(page, pageSize);

    const manufacturers = response?.items || [];
    const total = response?.total || 0;
    const totalPages = response?.totalPages || 1;

    const filteredManufacturers = search
        ? manufacturers?.filter((m: Manufacturer) =>
            m.name.toLowerCase().includes(search.toLowerCase())
        )
        : manufacturers;

    return (
        <Container>
            <PageHeader
                title="Véhicules"
                description="Parcourez notre catalogue par constructeur automobile"
            />

            <div className="mt-6 mb-8 max-w-md">
                <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Rechercher un constructeur..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9"
                    />
                </div>
            </div>

            {isLoading ? (
                <div className="flex justify-center py-12">
                    <LoadingSpinner size="lg" />
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {filteredManufacturers?.map((manufacturer: Manufacturer) => (
                            <Card key={manufacturer.id} className="p-6 flex flex-col items-center justify-center hover:shadow-lg transition-all hover:border-primary/50 cursor-pointer h-full group relative">
                                <Link href={`/vehicles/${manufacturer.id}`} className="flex flex-col items-center w-full">
                                    <div className="h-16 w-16 bg-muted/30 rounded-full flex items-center justify-center mb-4">
                                        <Car className="h-8 w-8 text-muted-foreground" />
                                    </div>
                                    <h3 className="font-semibold text-center">{manufacturer.name}</h3>
                                    <p className="text-xs text-muted-foreground mt-1">{manufacturer.modelsCount || 0} modèles</p>
                                </Link>
                                <Link
                                    href={`/search?manufacturer=${manufacturer.id}`}
                                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-2 rounded-full bg-primary/10 hover:bg-primary/20"
                                    title="Rechercher des articles"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <Search className="h-4 w-4 text-primary" />
                                </Link>
                            </Card>
                        ))}

                        {filteredManufacturers?.length === 0 && (
                            <div className="col-span-full text-center py-12 text-muted-foreground">
                                Aucun constructeur trouvé pour "{search}"
                            </div>
                        )}
                    </div>

                    {!search && total > pageSize && (
                        <PaginationControls
                            currentPage={page}
                            totalPages={totalPages}
                            onPageChange={(newPage) => setPage(newPage)}
                            className="mt-8"
                        />
                    )}
                </>
            )}
        </Container>
    );
}
