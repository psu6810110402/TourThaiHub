// frontend/src/app/(app)/tours/page.tsx
'use client';

import { useState } from 'react';
import { TourGrid } from '@/components/features/tours/TourGrid';
import { TourFilters } from '@/components/features/tours/TourFilters';
import { Search } from 'lucide-react';

export default function DiscoverPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState<string | undefined>(undefined);

    return (
        <div className="container mx-auto py-8 px-4 sm:px-6 lg:px-8">

            {/* Header & Search */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">ค้นหาทัวร์</h1>
                    <p className="text-muted-foreground mt-2">ค้นพบประสบการณ์การเดินทางที่สมบูรณ์แบบสำหรับคุณ</p>
                </div>

                <div className="relative w-full md:w-96">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        type="text"
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        placeholder="ค้นหาชื่อทัวร์ หรือสถานที่..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            <div className="flex flex-col md:flex-row gap-8">
                {/* Sidebar Filters */}
                <aside className="w-full md:w-64 flex-shrink-0">
                    <div className="sticky top-24">
                        <TourFilters onFilterChange={(filters) => {
                            // Handle filter changes here, which might update state passed to useTours later
                            console.log(filters);
                        }} />
                    </div>
                </aside>

                {/* Main Content Grid */}
                <main className="flex-1">
                    {/* We pass the search term or category down to TourGrid when useTours supports it */}
                    <TourGrid category={activeCategory} />
                </main>
            </div>
        </div>
    );
}
