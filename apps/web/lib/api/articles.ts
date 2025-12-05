import { useQuery } from '@tanstack/react-query';

const API = process.env.NEXT_PUBLIC_API_URL + '/api';

export function useSuppliers() {
    return useQuery({
        queryKey: ['suppliers'],
        queryFn: async () => {
            const res = await fetch(`${API}/supplier`, {
                credentials: 'include',
            });
            if (!res.ok) throw new Error('Failed to fetch suppliers');
            return res.json() as Promise<Array<{ id: number; name: string }>>;
        },
    });
}

export function useArticle(id: number | string) {
    return useQuery({
        queryKey: ['article', id],
        queryFn: async () => {
            if (!id) return null;
            const res = await fetch(`${API}/article/${id}`, {
                credentials: 'include',
            });
            if (!res.ok) throw new Error('Failed to fetch article');
            return res.json();
        },
        enabled: !!id,
    });
}
