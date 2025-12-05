'use client';

import { useState, useEffect } from 'react';
import { Check, ChevronsUpDown, Car, Settings, Factory } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select";
import { Card } from '@workspace/ui/components/card';
import { useManufacturers, useVehicleModels, useVehicleEngines } from '@/lib/api/vehicles';
import { Badge } from '@workspace/ui/components/badge';

interface VehicleSelectorProps {
    onVehicleSelect: (vehicle: { manufacturer: any, model: any, engine: any }) => void;
    className?: string;
}

export function VehicleSelector({ onVehicleSelect, className }: VehicleSelectorProps) {
    const [selectedManufacturer, setSelectedManufacturer] = useState<string>("");
    const [selectedModel, setSelectedModel] = useState<string>("");
    const [selectedEngine, setSelectedEngine] = useState<string>("");

    const { data: manufacturers } = useManufacturers();
    // We need to find the manufacturer object to get the ID for the model query
    const manufacturerObj = manufacturers?.items?.find((m: any) => m.name === selectedManufacturer) ||
        (Array.isArray(manufacturers) ? manufacturers.find((m: any) => m.name === selectedManufacturer) : null);

    const { data: models, isLoading: isLoadingModels } = useVehicleModels(manufacturerObj?.id);
    // Find model object for engine query
    const modelObj = models?.items?.find((m: any) => m.name === selectedModel) ||
        (Array.isArray(models) ? models.find((m: any) => m.name === selectedModel) : null);

    const { data: engines, isLoading: isLoadingEngines } = useVehicleEngines(modelObj?.id);

    // Handle paginated response
    const manufacturersList = manufacturers?.items || manufacturers || [];
    const modelsList = models?.items || models || [];
    const enginesList = engines?.items || engines || [];

    // Reset downstream selections when upstream changes
    const handleManufacturerChange = (value: string) => {
        setSelectedManufacturer(value);
        setSelectedModel("");
        setSelectedEngine("");
    };

    const handleModelChange = (value: string) => {
        setSelectedModel(value);
        setSelectedEngine("");
    };

    const handleEngineChange = (value: string) => {
        setSelectedEngine(value);
        // Find engine object to pass to parent
        const engineObj = enginesList.find((e: any) => e.engine.code === value);

        if (manufacturerObj && modelObj && engineObj) {
            onVehicleSelect({
                manufacturer: manufacturerObj,
                model: modelObj,
                engine: engineObj
            });
        }
    };

    return (
        <Card className={cn("p-4 grid gap-4 md:grid-cols-3", className)}>
            {/* Manufacturer Selector */}
            <Select value={selectedManufacturer} onValueChange={handleManufacturerChange}>
                <SelectTrigger className="h-12">
                    <div className="flex items-center truncate">
                        <Factory className="mr-2 h-4 w-4 text-muted-foreground" />
                        <SelectValue placeholder="Marque..." />
                    </div>
                </SelectTrigger>
                <SelectContent>
                    {manufacturersList?.map((manufacturer: any) => (
                        <SelectItem key={manufacturer.id} value={manufacturer.name}>
                            {manufacturer.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            {/* Model Selector */}
            <Select value={selectedModel} onValueChange={handleModelChange} disabled={!selectedManufacturer}>
                <SelectTrigger className="h-12">
                    <div className="flex items-center truncate">
                        <Car className="mr-2 h-4 w-4 text-muted-foreground" />
                        <SelectValue placeholder="Modèle..." />
                    </div>
                </SelectTrigger>
                <SelectContent>
                    {isLoadingModels ? (
                        <div className="p-2 text-sm text-muted-foreground">Chargement...</div>
                    ) : (
                        modelsList?.map((model: any) => (
                            <SelectItem key={model.id} value={model.name}>
                                {model.name} <span className="text-muted-foreground ml-1">({model.startYear} - {model.endYear})</span>
                            </SelectItem>
                        ))
                    )}
                </SelectContent>
            </Select>

            {/* Engine Selector */}
            <Select value={selectedEngine} onValueChange={handleEngineChange} disabled={!selectedModel}>
                <SelectTrigger className="h-12">
                    <div className="flex items-center truncate">
                        <Settings className="mr-2 h-4 w-4 text-muted-foreground" />
                        <SelectValue placeholder="Motorisation..." />
                    </div>
                </SelectTrigger>
                <SelectContent>
                    {isLoadingEngines ? (
                        <div className="p-2 text-sm text-muted-foreground">Chargement...</div>
                    ) : (
                        enginesList?.map((item: any) => (
                            <SelectItem key={item.id} value={item.engine.code}>
                                {item.engine.code} - {item.engine.fuelType} • {item.engine.power}CV
                            </SelectItem>
                        ))
                    )}
                </SelectContent>
            </Select>

            {selectedManufacturer && selectedModel && selectedEngine && (
                <div className="md:col-span-3 flex justify-end">
                    <Badge variant="secondary" className="text-xs">
                        Véhicule sélectionné : {selectedManufacturer} {selectedModel} {selectedEngine}
                    </Badge>
                </div>
            )}
        </Card>
    );
}
