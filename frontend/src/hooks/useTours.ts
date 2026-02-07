'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';

interface Tour {
  id: string;
  title: string;
  description: string;
  price: number;
}

export function useTours() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTours = async () => {
      try {
        const response = await api.get('/tours');
        setTours(response.data);
      } catch (err) {
        setError('Failed to fetch tours');
      } finally {
        setLoading(false);
      }
    };
    fetchTours();
  }, []);

  return { tours, loading, error };
}
