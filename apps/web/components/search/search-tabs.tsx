'use client';

import { useState, useEffect } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card } from '@workspace/ui/components/card';
import { Input } from '@workspace/ui/components/input';
import { Button } from '@workspace/ui/components/button';
import { Search, Car, Package } from 'lucide-react';
import { VehicleSelector } from './vehicle-selector';
import { useRouter, useSearchParams } from 'next/navigation';

interface SearchTabsProps {
    initialQuery?: string;
    onSearch: (query: string) => void;
    onVehicleSelect: (vehicle: any) => void;
}

export function SearchTabs({ initialQuery = '', onSearch, onVehicleSelect }: SearchTabsProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [query, setQuery] = useState(initialQuery);

    // Determine active tab based on URL params
    const hasVehicleParams = searchParams.has('manufacturer') || searchParams.has('model');
    const [activeTab, setActiveTab] = useState(hasVehicleParams ? 'vehicle' : 'article');

    const handleTextSearch = () => {
        if (query.trim()) {
            onSearch(query);
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2 h-14 p-1 bg-muted/50 backdrop-blur-sm">
                    <TabsTrigger
                        value="article"
                        className="h-full text-base data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all"
                    >
                        <Package className="mr-2 h-5 w-5" />
                        Recherche Article
                    </TabsTrigger>
                    <TabsTrigger
                        value="vehicle"
                        className="h-full text-base data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all"
                    >
                        <Car className="mr-2 h-5 w-5" />
                        Recherche Véhicule
                    </TabsTrigger>
                </TabsList>

                <div className="mt-6">
                    <TabsContent value="article" className="mt-0">
                        <Card className="p-8 shadow-lg border-muted/60">
                            <div className="flex flex-col space-y-4">
                                <div className="text-center mb-4">
                                    <h3 className="text-xl font-semibold mb-2">Trouvez votre pièce</h3>
                                    <p className="text-muted-foreground">Recherchez par référence, code OE, ou nom de pièce</p>
                                </div>
                                <div className="flex gap-3">
                                    <div className="relative flex-1">
                                        <Search className="absolute left-4 top-3.5 h-5 w-5 text-muted-foreground" />
                                        <Input
                                            type="text"
                                            placeholder="Ex: 600 0016 00, Filtre à huile..."
                                            value={query}
                                            onChange={(e) => setQuery(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleTextSearch()}
                                            className="pl-12 h-12 text-lg shadow-sm"
                                        />
                                    </div>
                                    <Button onClick={handleTextSearch} size="lg" className="px-8 h-12 text-base">
                                        Rechercher
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    </TabsContent>

                    <TabsContent value="vehicle" className="mt-0">
                        <Card className="p-8 shadow-lg border-muted/60">
                            <div className="text-center mb-6">
                                <h3 className="text-xl font-semibold mb-2">Sélectionnez votre véhicule</h3>
                                <p className="text-muted-foreground">Identifiez le véhicule pour voir les pièces compatibles</p>
                            </div>
                            <VehicleSelector onVehicleSelect={onVehicleSelect} />
                        </Card>
                    </TabsContent>
                </div>
            </Tabs>
        </div>
    );
}
