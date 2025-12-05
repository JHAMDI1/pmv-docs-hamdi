import { useQuery } from '@tanstack/react-query';
import type { SearchResponse } from '@/lib/types/search';

const API = process.env.NEXT_PUBLIC_API_URL + '/api';

interface SearchParams {
    q: string;
    supplierId?: number;
    category?: string;
    modelId?: number;
    manufacturerId?: number;
    size?: number;
    from?: number;
}

export function useSearch(params: SearchParams) {
    return useQuery({
        queryKey: ['search', params],
        queryFn: async () => {
            const queryParams = new URLSearchParams();
            if (params.q) queryParams.append('q', params.q);
            if (params.supplierId) queryParams.append('supplierId', params.supplierId.toString());
            if (params.category) queryParams.append('category', params.category);
            if (params.modelId) queryParams.append('modelId', params.modelId.toString());
            if (params.manufacturerId) queryParams.append('manufacturerId', params.manufacturerId.toString());
            if (params.size) queryParams.append('size', params.size.toString());
            if (params.from) queryParams.append('from', params.from.toString());

            const res = await fetch(`${API}/search?${queryParams.toString()}`, {
                credentials: 'include',
            });
            if (!res.ok) throw new Error('Failed to search');
            return res.json() as Promise<SearchResponse>;
        },
        enabled: !!params.q || !!params.supplierId || !!params.category || !!params.modelId || !!params.manufacturerId,
    });
}

// Fetch available categories with counts (runs on page load)
export interface CategoryWithCount {
    name: string;
    count: number;
}

export function useCategories() {
    return useQuery({
        queryKey: ['categories'],
        queryFn: async (): Promise<CategoryWithCount[]> => {
            // Fetch a minimal search just to get aggregations
            const res = await fetch(`${API}/search?size=0`, {
                credentials: 'include',
            });
            if (!res.ok) return [];
            const data = await res.json() as SearchResponse;
            return data?.aggregations?.by_category?.buckets?.map((b: any) => ({
                name: b.key,
                count: b.doc_count,
            })) || [];
        },
        staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    });
}

export function useSearchSuggestions(query: string) {
    return useQuery({
        queryKey: ['search-suggestions', query],
        queryFn: async () => {
            if (!query || query.length < 2) return { suggestions: [] };
            const res = await fetch(`${API}/search/suggest?q=${encodeURIComponent(query)}`, {
                credentials: 'include',
            });
            if (!res.ok) throw new Error('Failed to fetch suggestions');
            return res.json() as Promise<{ suggestions: Array<{ text: string; score: number }> }>;
        },
        enabled: query.length >= 2,
    });
}
