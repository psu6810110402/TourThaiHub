'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Tour as BackendTour } from '@/components/features/tours/TourCard';

export type Tour = BackendTour & {
  title?: string;
  time?: string;
  rating?: number;
  reviews?: string | number;
  img?: string;
  category?: string;
};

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
