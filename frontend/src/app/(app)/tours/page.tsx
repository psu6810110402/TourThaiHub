// frontend/src/app/(app)/tours/page.tsx
'use client';

import { useState } from 'react';
import { TourGrid } from '@/components/features/tours/TourGrid';
import {
  TourSearchHeader,
  type TourFilterState,
} from '@/components/features/tours/TourSearchHeader';

const DEFAULT_FILTERS: TourFilterState = {
  sort: 'default',
  price: { min: 0, max: -1 },
  popular: { minRating: 0, minReviews: 0 },
  region: '',
  province: '',
  tourType: '',
};

export default function DiscoverPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [filters, setFilters] = useState<TourFilterState>(DEFAULT_FILTERS);

  const handleSearch = () => {
    setAppliedSearch(searchQuery);
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <TourSearchHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearch={handleSearch}
        filters={filters}
        onFiltersChange={setFilters}
      />

      <div className="container mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row gap-8">
          <main className="flex-1">
            <TourGrid
              searchQuery={appliedSearch}
              filters={filters}
            />
          </main>
        </div>
      </div>
    </div>
  );
}
