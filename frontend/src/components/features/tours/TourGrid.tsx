"use client";

import { useTours, Tour, TourFilters } from "@/hooks/useTours";
import { TourCard } from "./TourCard";

interface TourGridProps {
  filters?: TourFilters;
}

export function TourGrid({ filters }: TourGridProps) {
  const { tours, loading, error } = useTours(filters);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="h-[400px] rounded-xl bg-gray-100 animate-pulse border border-gray-200"
          >
            <div className="h-56 bg-gray-200 rounded-t-xl mb-4 w-full"></div>
            <div className="px-5">
              <div className="h-4 bg-gray-200 w-3/4 mb-3 rounded"></div>
              <div className="h-6 bg-gray-200 w-1/2 mb-4 rounded"></div>
              <div className="mt-8 pt-4 border-t border-gray-100 flex justify-between">
                <div className="h-4 bg-gray-200 w-1/4 rounded"></div>
                <div className="h-8 bg-gray-200 w-1/3 rounded-full"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return <div className="text-center text-red-500 py-10 bg-red-50 rounded-2xl border border-red-100">{error}</div>;
  }

  if (tours.length === 0) {
    return (
      <div className="text-center text-gray-500 py-16 bg-white rounded-2xl border border-gray-100">ไม่พบข้อมูลทัวร์ในหมวดหมู่นี้ หรือยังไม่มีการเปิดจองทัวร์ในขณะนี้</div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {tours.map((tour: Tour) => (
        <TourCard key={tour.id} tour={tour as import('./TourCard').Tour} />
      ))}
    </div>
  );
}
