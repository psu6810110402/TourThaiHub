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

export interface TourFilters {
  category?: string;
  region?: string;
  province?: string;
  search?: string;
  maxPrice?: number;
  sortBy?: string;
}

export function useTours(filters: TourFilters = {}) {
  const { data: tours = [], isLoading: loading, error } = useQuery({
    queryKey: ['tours', filters],
    queryFn: async () => {
      // Clean up filters: remove "ทั้งหมด" and undefined values
      const params: any = {};

      if (filters.category && filters.category !== "ทั้งหมด") params.category = filters.category;
      if (filters.region && filters.region !== "ทั้งหมด") params.region = filters.region;
      if (filters.province && filters.province !== "ทั้งหมด") params.province = filters.province;
      if (filters.search) params.search = filters.search;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;
      if (filters.sortBy) params.sortBy = filters.sortBy;

      const response = await api.get('/tours', { params });
      return (response.data?.data || response.data) as Tour[];
    },
    staleTime: 60 * 1000, // 1 minute
  });

  return { tours, loading, error: error ? error.message : null };
}
