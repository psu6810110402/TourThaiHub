import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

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
}

export function useTours(category?: string) {
  const { data: tours = [], isLoading: loading, error } = useQuery({
    queryKey: ['tours', category],
    queryFn: async () => {
      const params = category && category !== "ทั้งหมด" ? { category } : {};
      const response = await api.get('/tours', { params });
      
      // Parse response from backend
      const fetchedTours = (response.data?.data || response.data) as Tour[];
      return fetchedTours || [];
    },
    staleTime: 60 * 1000, // 1 minute
  });

  return { tours, loading, error: error ? error.message : null };
}
