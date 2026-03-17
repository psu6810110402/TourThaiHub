// frontend/src/app/(app)/tours/page.tsx
"use client";

import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { TourCard, type Tour } from "@/components/features/tours/TourCard";
import { TourFilters, type SortOption } from "@/components/features/tours/TourFilters";
import { Search } from "lucide-react";
import { motion } from "framer-motion";

// Removed redundant constants as they are now handled by TourFilters

export default function ToursPage() {
  // ─── Filters State ──────────────────────────────
  const [filters, setFilters] = useState({
    sort: "latest" as SortOption,
    region: "",
    province: "",
    tourType: "",
    rating: 0,
    search: "",
    minPrice: 0,
    maxPrice: 0 // Will be initialized by priceBounds
  });

  // ─── Fetch all tours ─────────────────────────────
  const {
    data: allTours = [],
    isLoading,
    error,
  } = useQuery<Tour[]>({
    queryKey: ["tours", "all"],
    queryFn: async () => {
      const res = await api.get("/tours", { params: { all: true } });
      return (res.data?.data || res.data) as Tour[];
    },
    staleTime: 60_000,
  });

  // ─── Calculation for Counts & Bounds ────────────────
  const stats = useMemo(() => {
    const counts = {
      regions: {} as Record<string, number>,
      provinces: {} as Record<string, number>,
      types: {} as Record<string, number>
    };
    let minPrice = Infinity;
    let maxPrice = -Infinity;

    console.log("allTours:", allTours);
    console.log("min/max prices raw:", allTours.map(t => t.price));
    
    allTours.forEach(tour => {
      // Convert price to number once safely
      const price = typeof tour.price === 'number' ? tour.price : Number(tour.price);
      
      // Region counts
      if (tour.region) {
        counts.regions[tour.region] = (counts.regions[tour.region] || 0) + 1;
      }
      // Province counts
      if (tour.province) {
        counts.provinces[tour.province] = (counts.provinces[tour.province] || 0) + 1;
      }
      // Type counts
      if (tour.type) {
        counts.types[tour.type] = (counts.types[tour.type] || 0) + 1;
      }
      // Price bounds
      if (!isNaN(price)) {
        if (price < minPrice) minPrice = price;
        if (price > maxPrice) maxPrice = price;
      }
    });

    // Default bounds if no tours
    if (minPrice === Infinity) minPrice = 0;
    if (maxPrice === -Infinity) maxPrice = 100000;

    console.log("Calculated stats:", { counts, priceBounds: [minPrice, maxPrice] });
    return { counts, priceBounds: [minPrice, maxPrice] as [number, number] };
  }, [allTours]);

  // Sync maxPrice filter if it's 0 (initial state)
  useEffect(() => {
    if (filters.maxPrice === 0 && stats.priceBounds[1] > 0) {
      setFilters((prev) => ({ ...prev, maxPrice: stats.priceBounds[1] }));
    }
  }, [stats.priceBounds, filters.maxPrice]);


  // ─── Filter Logic ────────────────────────────────
  const filteredTours = useMemo(() => {
    let result = [...allTours];

    // region
    if (filters.region) result = result.filter((t: any) => t.region === filters.region);

    // province
    if (filters.province) result = result.filter((t: any) => t.province === filters.province);

    // type
    if (filters.tourType) result = result.filter((t) => t.type === filters.tourType);

    // rating
    if (filters.rating > 0) {
      result = result.filter((t) => (t.averageRating || 0) >= filters.rating);
    }

    // price - filter if user changed from total bounds or if explicitly set
    const pMin = Number(filters.minPrice);
    const pMax = Number(filters.maxPrice);
    if (!isNaN(pMin) && !isNaN(pMax)) {
      result = result.filter(t => {
        const p = Number(t.price);
        return p >= pMin && p <= pMax;
      });
    }

    // sort
    switch (filters.sort) {
      case "price_asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        result.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
        break;
      case "popular":
        result.sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0));
        break;
      default:
        break; // latest = default API order
    }

    // search
    if (filters.search) {
      const kw = filters.search.toLowerCase();
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(kw) ||
          t.description?.toLowerCase().includes(kw)
      );
    }

    return result;
  }, [allTours, filters]);

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] pb-24">

      {/* ─── Header Section ─── */}
      <section className="bg-white pt-20 pb-12 relative overflow-hidden border-b border-gray-100/50">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-teal-50/30 rounded-full blur-[100px] -mr-64 -mt-64" />
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="flex flex-col gap-8"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>

                <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight leading-tight">
                  ค้นหา <span className="text-[#00A99D]">ทริปที่ใช่</span> <br />
                  ในแบบที่คุณชอบ
                </h1>
              </div>

              {/* Keyword Search Only here */}
              <div className="w-full md:w-[800px]">
                <div className="relative group">
                  <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
                    <Search className="w-5 h-5 text-[#00A99D]" />
                  </div>
                  <input 
                    type="text"
                    placeholder="ค้นหาชื่อทัวร์ กิจกรรม หรือสถานที่..."
                    value={filters.search}
                    onChange={(e) => handleFilterChange("search", e.target.value)}
                    className="w-full bg-white border-2 border-gray-100 focus:border-[#00A99D] rounded-2xl py-4 pl-14 pr-32 text-gray-900 font-bold placeholder:font-medium placeholder:text-gray-400 focus:outline-none transition-all shadow-sm group-hover:shadow-md"
                  />
                  <button 
                    className="absolute right-2 top-2 bottom-2 bg-[#00A99D] hover:bg-[#008f85] text-white px-6 rounded-xl font-bold transition-all shadow-[0_4px_14px_0_rgba(0,169,157,0.39)] flex items-center gap-2"
                  >
                    <span>ค้นหา</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Premium Horizontal Filter Bar */}
            <TourFilters 
              currentFilters={filters}
              onFilterChange={handleFilterChange}
              counts={stats.counts}
              priceBounds={stats.priceBounds}
            />
          </motion.div>
        </div>
      </section>

      {/* ─── Main Content Layout ─── */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-gray-900">{filteredTours.length}</span>
            <span className="text-gray-400 font-bold text-sm uppercase tracking-widest">ทัวร์ที่พบ</span>
          </div>
          
          {/* Active Filters Row (Optional) */}
          {(filters.region || filters.tourType || filters.province || filters.rating > 0 || filters.minPrice > stats.priceBounds[0] || filters.maxPrice < stats.priceBounds[1]) && (
            <button 
              onClick={() => setFilters({
                sort: "latest",
                region: "",
                province: "",
                tourType: "",
                rating: 0,
                search: filters.search,
                minPrice: stats.priceBounds[0],
                maxPrice: stats.priceBounds[1]
              })}
              className="px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-full text-[11px] font-bold text-gray-500 uppercase tracking-widest transition-colors flex items-center gap-2"
            >
              <span>ล้างตัวกรองทั้งหมด</span>
              <div className="w-1.5 h-1.5 rounded-full bg-[#00A99D]" />
            </button>
          )}
        </div>

        {/* Results Grid - 4 Columns on Large Screens */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="aspect-[4/5] rounded-3xl bg-gray-100 animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-20 bg-rose-50 rounded-3xl border border-rose-100">
            <p className="text-rose-600 font-bold">ไม่สามารถโหลดข้อมูลได้ในขณะนี้</p>
          </div>
        ) : filteredTours.length === 0 ? (
          <div className="text-center py-32 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
            <Search className="w-16 h-16 text-gray-200 mx-auto mb-6" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">ไม่พบรายการที่คุณค้นหา</h3>
            <p className="text-gray-400 text-sm">ลองเปลี่ยนเงื่อนไขการค้นหาหรือล้างตัวกรอง</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredTours.map((tour) => (
              <TourCard key={tour.id} tour={tour} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
