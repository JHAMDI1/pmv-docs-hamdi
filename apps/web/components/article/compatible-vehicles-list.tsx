'use client';

import { useQuery } from '@tanstack/react-query';
import { Truck, Calendar } from 'lucide-react';
import { Badge } from '@workspace/ui/components/badge';

interface CompatibleVehicle {
    linkage_id: number;
    valid_from_year?: number;
    valid_to_year?: number;
    model_id: number;
    model_name: string;
    manufacturer_id: number;
    manufacturer_name: string;
}

interface CompatibleVehiclesListProps {
    articleId: number;
}

export function CompatibleVehiclesList({ articleId }: CompatibleVehiclesListProps) {
    const { data, isLoading, error } = useQuery({
        queryKey: ['article-vehicles', articleId],
        queryFn: async () => {
            const res = await fetch(`/api/article/${articleId}/vehicles?page=1&limit=20`);
            if (!res.ok) throw new Error('Failed to fetch vehicles');
            return res.json();
        },
    });

    if (isLoading) {
        return (
            <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-16 bg-muted animate-pulse rounded-md" />
                ))}
            </div>
        );
    }

    if (error || !data?.items) {
        return (
            <p className="text-sm text-muted-foreground">
                Impossible de charger les véhicules compatibles.
            </p>
        );
    }

    if (data.items.length === 0) {
        return (
            <p className="text-sm text-muted-foreground">
                Aucun véhicule compatible trouvé.
            </p>
        );
    }

    return (
        <div className="space-y-3">
            <p className="text-sm font-medium">
                {data.total} véhicule{data.total > 1 ? 's' : ''} compatible{data.total > 1 ? 's' : ''}
            </p>

            <div className="space-y-2 max-h-96 overflow-y-auto">
                {data.items.map((vehicle: CompatibleVehicle) => (
                    <div
                        key={vehicle.linkage_id}
                        className="border rounded-lg p-3 hover:bg-muted/50 transition-colors"
                    >
                        <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2 flex-1">
                                <Truck className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                                <div className="space-y-1">
                                    <p className="font-medium text-sm leading-tight">
                                        {vehicle.manufacturer_name}
                                    </p>
                                    <p className="text-sm text-muted-foreground leading-tight">
                                        {vehicle.model_name}
                                    </p>
                                </div>
                            </div>

                            {(vehicle.valid_from_year || vehicle.valid_to_year) && (
                                <Badge variant="secondary" className="flex items-center gap-1 text-xs">
                                    <Calendar className="h-3 w-3" />
                                    {vehicle.valid_from_year || '?'} - {vehicle.valid_to_year || '?'}
                                </Badge>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {data.totalPages > 1 && (
                <p className="text-xs text-muted-foreground text-center pt-2">
                    Page 1 sur {data.totalPages}
                </p>
            )}
        </div>
    );
}
