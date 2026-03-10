// frontend/src/hooks/useTours.ts
'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
//import { Tour as BackendTour } from '@/components/features/tours/TourCard';

/*export type Tour = BackendTour & {
  title?: string;
  time?: string;
  rating?: number;
  reviews?: string | number;
  img?: string;
  category?: string;
};
*/
// Interface matching the Tour information needed for components
export interface Tour {
  id: string;
  title?: string;
  name?: string;
  location: string;
  time?: string;
  duration?: string;
  rating: number;
  reviews: string | number;
  price: number;
  img?: string;
  images?: string[];
  category: string;
  description?: string;
  type?: string;
  reviewCount?: number;
  averageRating?: number;
  schedules?: {
    id: string;
    maxSeats: number;
    bookedSeats: number;
    startDate?: string;
    endDate?: string;
  }[];
}

export function useTours(category?: string) {
  const { data: tours = [], isLoading: loading, error } = useQuery({
    queryKey: ['tours', category],
    queryFn: async () => {
      const params = category && category !== "ทั้งหมด" ? { category } : {};
      const response = await api.get('/tours', { params });
      // The backend returns { data: [...], meta: {...} } so we need response.data.data
      return (response.data?.data || response.data) as Tour[];
    },
    staleTime: 60 * 1000, // 1 minute
  });

  return { tours, loading, error: error ? error.message : null };
}
