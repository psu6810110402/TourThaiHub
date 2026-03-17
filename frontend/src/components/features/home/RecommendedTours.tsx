"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { toursApi } from "@/lib/api";
import { TourCard } from "@/components/features/tours/TourCard";

export default function RecommendedTours() {
    const { data: response, isLoading, isError } = useQuery({
        queryKey: ['tours', 'popular'],
        queryFn: () => toursApi.getPopular(8),
    });

    const tours = response?.data || [];

    return (
        <section className="py-12 px-6 max-w-7xl mx-auto w-full bg-white">
            <div className="mb-10">
                <h2 className="text-3xl font-black text-gray-900 mb-2">ทัวร์ยอดนิยม</h2>
                <p className="text-gray-500 font-medium">ทัวร์ที่มียอดจองสูงสุดในขณะนี้ </p>
            </div>

            {isLoading && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="bg-white rounded-3xl border border-gray-100 h-72 animate-pulse">
                            <div className="h-48 bg-gray-200 rounded-t-3xl" />
                            <div className="p-5 space-y-3">
                                <div className="h-4 bg-gray-200 w-3/4 rounded" />
                                <div className="h-3 bg-gray-200 w-1/2 rounded" />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {isError && (
                <div className="text-center text-red-500 py-12 font-medium">
                    เกิดข้อผิดพลาดในการโหลดข้อมูลทัวร์
                </div>
            )}

            {!isLoading && !isError && tours.length === 0 && (
                <div className="text-center text-gray-400 py-12 font-medium">
                    ยังไม่มีทัวร์ยอดนิยมในขณะนี้
                </div>
            )}

            {!isLoading && !isError && tours.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {tours.map((tour: any) => (
                        <TourCard key={tour.id} tour={tour} />
                    ))}
                </div>
            )}
        </section>
    );
}