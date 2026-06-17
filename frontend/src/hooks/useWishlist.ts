// frontend/src/hooks/useWishlist.ts
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { Tour } from '@/components/features/tours/TourCard';

export interface WishlistItem extends Tour {
  wishlistId: string;
  addedAt: string;
}

export function useWishlist() {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuthStore();

  // Fetch wishlist — only if user is authenticated
  const { data: wishlist = [], isLoading: loading, error } = useQuery<WishlistItem[]>({
    queryKey: ['wishlist'],
    queryFn: async () => {
      const response = await api.get('/wishlist');
      return (response.data?.data || response.data) as WishlistItem[];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: isAuthenticated, // ✅ Only fetch if authenticated
  });

  // Add to wishlist
  const addMutation = useMutation({
    mutationFn: async (tourId: string) => {
      const response = await api.post(`/wishlist/${tourId}`);
      return response.data;
    },
    onMutate: async (tourId) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['wishlist'] });

      // Snapshot the previous value
      const previousWishlist = queryClient.getQueryData<WishlistItem[]>(['wishlist']);

      // We don't have the full tour object here to optimistically add it perfectly,
      // but we can invalidate on settled. For "remove", optimistic update is easier.
      
      return { previousWishlist };
    },
    onError: (err, tourId, context) => {
      if (context?.previousWishlist) {
        queryClient.setQueryData(['wishlist'], context.previousWishlist);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    },
  });

  // Remove from wishlist
  const removeMutation = useMutation({
    mutationFn: async (tourId: string) => {
      const response = await api.delete(`/wishlist/${tourId}`);
      return response.data;
    },
    onMutate: async (tourId) => {
      await queryClient.cancelQueries({ queryKey: ['wishlist'] });
      const previousWishlist = queryClient.getQueryData<WishlistItem[]>(['wishlist']);

      if (previousWishlist) {
        queryClient.setQueryData(['wishlist'], 
          previousWishlist.filter(item => item.id !== tourId)
        );
      }

      return { previousWishlist };
    },
    onError: (err, tourId, context) => {
      if (context?.previousWishlist) {
        queryClient.setQueryData(['wishlist'], context.previousWishlist);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    },
  });

  // Helper to check if a tour is in wishlist
  const isInWishlist = (tourId: string) => {
    return wishlist.some(item => item.id === tourId);
  };

  return {
    wishlist,
    loading,
    error: error ? (error as Error).message : null,
    addToWishlist: addMutation.mutate,
    removeFromWishlist: removeMutation.mutate,
    isAdding: addMutation.isPending,
    isRemoving: removeMutation.isPending,
    isMutating: addMutation.isPending || removeMutation.isPending,
    isInWishlist
  };
}
