import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

const API = process.env.NEXT_PUBLIC_API_URL + '/api';

export interface User {
    id: number;
    email: string;
    firstName?: string;
    lastName?: string;
    role: {
        code: string;
        name: string;
    };
}

export const authClient = {
    useSession: () => {
        return useQuery({
            queryKey: ['session'],
            queryFn: async () => {
                try {
                    const res = await fetch(`${API}/auth/session`, {
                        credentials: 'include',
                        headers: { 'Content-Type': 'application/json' }
                    });
                    if (!res.ok) return null;
                    return await res.json() as { user: User };
                } catch (e) {
                    return null;
                }
            },
            retry: false,
            staleTime: 1000 * 60 * 5, // 5 minutes
        });
    },

    signOut: async () => {
        await fetch(`${API}/auth/sign-out`, {
            method: 'POST',
            credentials: 'include'
        });
        window.location.href = '/login';
    },

    signIn: {
        email: async (data: any) => {
            const res = await fetch(`${API}/auth/sign-in/email`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
                credentials: 'include'
            });
            if (!res.ok) throw new Error('Login failed');
            return res.json();
        }
    },

    signUp: {
        email: async (data: any) => {
            const res = await fetch(`${API}/auth/sign-up/email`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
                credentials: 'include'
            });
            if (!res.ok) throw new Error('Registration failed');
            return res.json();
        }
    }
};
