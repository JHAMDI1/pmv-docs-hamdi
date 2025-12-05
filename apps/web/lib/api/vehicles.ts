import { useQuery } from '@tanstack/react-query';
import type { PmvModel, Manufacturer } from '@/lib/types/vehicle';

const API = process.env.NEXT_PUBLIC_API_URL + '/api';

export function useManufacturers(page?: number, limit?: number) {
    const usePagination = page !== undefined || limit !== undefined;
    return useQuery({
        queryKey: ['manufacturers', page, limit],
        queryFn: async () => {
            if (!usePagination) {
                // No pagination - load all
                const res = await fetch(`${API}/manufacturer`, { credentials: 'include' });
                if (!res.ok) throw new Error('Failed to fetch manufacturers');
                return res.json();
            }
            // With pagination
            const params = new URLSearchParams();
            if (page) params.append('page', String(page));
            if (limit) params.append('limit', String(limit));
            const url = `${API}/manufacturer?${params.toString()}`;
            const res = await fetch(url, { credentials: 'include' });
            if (!res.ok) throw new Error('Failed to fetch manufacturers');
            return res.json();
        },
    });
}

export function useVehicleModels(manufacturerId?: number, page?: number, limit?: number) {
    const usePagination = page !== undefined || limit !== undefined;
    return useQuery({
        queryKey: ['vehicle-models', manufacturerId, page, limit],
        queryFn: async () => {
            if (!manufacturerId) return { items: [], total: 0, page: 1, limit: 50, totalPages: 0 };

            if (!usePagination) {
                // No pagination - load all for this manufacturer
                const url = `${API}/model?manufacturerId=${manufacturerId}`;
                const res = await fetch(url);
                if (!res.ok) throw new Error('Failed to fetch models');
                return res.json();
            }

            // With pagination
            const params = new URLSearchParams();
            params.append('manufacturerId', String(manufacturerId));
            if (page) params.append('page', String(page));
            if (limit) params.append('limit', String(limit));
            const url = `${API}/model?${params.toString()}`;
            const res = await fetch(url);
            if (!res.ok) throw new Error('Failed to fetch models');
            return res.json();
        },
        enabled: !!manufacturerId,
    });
}

export function useVehicleEngines(modelId?: number) {
    return useQuery({
        queryKey: ['vehicle-engines', modelId],
        queryFn: async () => {
            if (!modelId) return [];
            const res = await fetch(`${API}/vehicle-engines/by-model/${modelId}`);
            if (!res.ok) throw new Error('Failed to fetch engines');
            const data = await res.json();
            return data.items || []; // Handle pagination structure
        },
        enabled: !!modelId,
    });
}
