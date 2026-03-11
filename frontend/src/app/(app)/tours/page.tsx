'use client';

import { useState, useEffect } from 'react';
import { TourGrid } from '@/components/features/tours/TourGrid';
import { TourFilters as TourFiltersComp } from '@/components/features/tours/TourFilters';
import { Search, SlidersHorizontal } from 'lucide-react';
import { TourFilters } from '@/hooks/useTours';

export default function DiscoverPage() {
    const [filters, setFilters] = useState<TourFilters>({
        sortBy: 'newest'
    });
    const [searchQuery, setSearchQuery] = useState('');

    // Debounce search query
    useEffect(() => {
        const timer = setTimeout(() => {
            setFilters(prev => ({ ...prev, search: searchQuery }));
        }, 500);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    const handleFilterChange = (newFilters: any) => {
        setFilters(prev => ({
            ...prev,
            ...newFilters
        }));
    };

    const handleSortChange = (sortBy: string) => {
        setFilters(prev => ({ ...prev, sortBy }));
    };

    return (
        <div className="container mx-auto py-8 px-4 sm:px-6 lg:px-8">

            {/* Header & Search */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">ค้นหาทัวร์</h1>
                    <p className="text-muted-foreground mt-2">ค้นพบประสบการณ์การเดินทางที่สมบูรณ์แบบสำหรับคุณ</p>
                </div>

                <div className="flex flex-col sm:flex-row w-full lg:w-auto gap-4 items-center">
                    <div className="relative w-full sm:w-80">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all sm:text-sm shadow-sm"
                            placeholder="ค้นหาชื่อทัวร์ หรือสถานที่..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        <SlidersHorizontal className="h-5 w-5 text-gray-400 hidden sm:block" />
                        <select
                            className="block w-full sm:w-48 pl-3 pr-10 py-2.5 border border-gray-200 rounded-xl bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-sm appearance-none cursor-pointer"
                            value={filters.sortBy}
                            onChange={(e) => handleSortChange(e.target.value)}
                        >
                            <option value="newest">บันทึกใหม่ล่าสุด</option>
                            <option value="rating_desc">คะแนนรีวิวสูงสุด</option>
                            <option value="popularity_desc">ยอดนิยมสูงสุด</option>
                            <option value="price_asc">ราคา: ต่ำ - สูง</option>
                            <option value="price_desc">ราคา: สูง - ต่ำ</option>
                        </select>
                    </div>
                </div>
            </div>

            <div className="flex flex-col md:flex-row gap-8">
                {/* Sidebar Filters */}
                <aside className="w-full md:w-72 flex-shrink-0">
                    <div className="sticky top-24">
                        <TourFiltersComp onFilterChange={handleFilterChange} />
                    </div>
                </aside>

                {/* Main Content Grid */}
                <main className="flex-1">
                    <TourGrid filters={filters} />
                </main>
            </div>
        </div>
    );
}
