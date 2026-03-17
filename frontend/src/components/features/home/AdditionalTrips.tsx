"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { toursApi } from "@/lib/api";
import { TourCard } from "@/components/features/tours/TourCard";

export default function AdditionalTrips() {
    const { data: response, isLoading } = useQuery({
        queryKey: ['tours', 'additional'],
        queryFn: () => toursApi.getTours({ page: 2, limit: 4 }),
    });

    const tours = response?.data || [];

    return (
        <section className="py-12 px-4 max-w-7xl mx-auto w-full">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-10 gap-4">
                <div>
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">ทริปเพิ่มเติม</h2>
                    <p className="text-gray-500 text-sm font-medium">ค้นหาทัวร์น่าสนใจ จัดราคาโดนใจสำหรับคุณ</p>
                </div>
                <div className="flex gap-3">
                    <button className="p-2.5 rounded-full border-2 border-gray-200 text-gray-400 hover:text-[#00A99D] hover:border-[#00A99D] transition-colors"><ChevronLeft className="w-5 h-5" /></button>
                    <button className="p-2.5 rounded-full bg-[#00A99D] text-white hover:bg-teal-500 shadow-md shadow-teal-500/20 transition-colors"><ChevronRight className="w-5 h-5" /></button>
                </div>
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="bg-white rounded-[1.5rem] p-3.5 border border-gray-100 h-72 animate-pulse">
                            <div className="h-44 bg-gray-200 rounded-2xl mb-4" />
                            <div className="h-4 bg-gray-200 w-3/4 mb-2 rounded" />
                            <div className="h-3 bg-gray-200 w-1/2 rounded" />
                        </div>
                    ))}
                </div>
            ) : tours.length === 0 ? (
                <div className="text-center text-gray-400 py-12 font-medium">
                    ยังไม่มีทริปเพิ่มเติมในขณะนี้
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {tours.map((tour: any) => (
                        <TourCard key={`more-${tour.id}`} tour={tour} />
                    ))}
                </div>
            )}
        </section>
    );
}