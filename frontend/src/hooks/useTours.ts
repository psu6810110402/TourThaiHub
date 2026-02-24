'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

// Interface matching the Tour information needed for components
export interface Tour {
  id: string;
  title: string;
  location: string;
  time: string;
  rating: number;
  reviews: string | number;
  price: number;
  img: string;
  category: string;
}

export function useTours(category?: string) {
  const { data: tours = [], isLoading: loading, error } = useQuery({
    queryKey: ['tours', category],
    queryFn: async () => {
      const params = category && category !== "ทั้งหมด" ? { category } : {};
      const response = await api.get('/tours', { params });
      return response.data as Tour[];
    },
    staleTime: 60 * 1000, // 1 minute
  });

  return { tours, loading, error: error ? error.message : null };
}
