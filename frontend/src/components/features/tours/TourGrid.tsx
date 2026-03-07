"use client";

import { useMemo } from "react";
import { useTours, Tour } from "@/hooks/useTours";
import { TourCard } from "./TourCard";
import type { TourFilterState } from "./TourSearchHeader";

interface TourGridProps {
  category?: string;
  searchQuery?: string;
  filters?: TourFilterState;
}

export function TourGrid({ category, searchQuery, filters }: TourGridProps) {
  const { tours, loading, error } = useTours(category);

  const processedTours = useMemo(() => {
    let result = [...tours];

    // Search filter
    if (searchQuery && searchQuery.trim() !== "") {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(
        (t) =>
          (t.name || "").toLowerCase().includes(q) ||
          (t.title || "").toLowerCase().includes(q) ||
          (t.location || "").toLowerCase().includes(q) ||
          (t.description || "").toLowerCase().includes(q)
      );
    }

    if (filters) {
      // Price filter
      const { min, max } = filters.price;
      if (min > 0) result = result.filter((t) => t.price >= min);
      if (max !== -1) result = result.filter((t) => t.price <= max);

      // Region filter
      if (filters.region) {
        result = result.filter(
          (t) => (t as Record<string, unknown>).region === filters.region
        );
      }

      // Province filter
      if (filters.province) {
        result = result.filter(
          (t) => (t as Record<string, unknown>).province === filters.province
        );
      }

      // Tour type filter
      if (filters.tourType) {
        result = result.filter((t) => t.type === filters.tourType);
      }

      // Popular filters
      if (filters.popular.minRating > 0) {
        result = result.filter((t) => t.rating >= filters.popular.minRating);
      }
      if (filters.popular.minReviews > 0) {
        result = result.filter((t) => {
          const reviewCount =
            typeof t.reviews === "string" ? parseInt(t.reviews) || 0 : t.reviews;
          return reviewCount >= filters.popular.minReviews;
        });
      }

      // Sort
      switch (filters.sort) {
        case "name-asc":
          result.sort((a, b) =>
            (a.name || a.title || "").localeCompare(b.name || b.title || "", "th")
          );
          break;
        case "name-desc":
          result.sort((a, b) =>
            (b.name || b.title || "").localeCompare(a.name || a.title || "", "th")
          );
          break;
        case "price-asc":
          result.sort((a, b) => a.price - b.price);
          break;
        case "price-desc":
          result.sort((a, b) => b.price - a.price);
          break;
        default:
          break;
      }
    }

    return result;
  }, [tours, searchQuery, filters]);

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
    return (
      <div className="text-center text-red-500 py-10 bg-red-50 rounded-2xl border border-red-100">
        {error}
      </div>
    );
  }

  if (processedTours.length === 0) {
    return (
      <div className="text-center text-gray-500 py-16 bg-white rounded-2xl border border-gray-100">
        ไม่พบข้อมูลทัวร์ที่ตรงกับเงื่อนไข ลองปรับตัวกรองหรือคำค้นหาใหม่
      </div>
    );
  }

  return (
    <>
      <p className="text-sm text-gray-500 mb-4">
        พบ {processedTours.length} ทัวร์
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {processedTours.map((tour: Tour) => (
          <TourCard key={tour.id} tour={tour as import("./TourCard").Tour} />
        ))}
      </div>
    </>
  );
}
