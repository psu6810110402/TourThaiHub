"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Star, MapPin, Heart, Clock, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { toursApi } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";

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
                    {tours.map((tour: any) => {
                        const mainImage = getImageUrl(tour.images);

                        // Calculate available seats
                        const schedules = tour.schedules || [];
                        const totalAvailable = schedules.reduce((sum: number, sch: any) => sum + Math.max(0, sch.maxSeats - sch.bookedSeats), 0);
                        const totalMax = schedules.reduce((sum: number, sch: any) => sum + sch.maxSeats, 0);
                        const hasSchedules = schedules.length > 0;
                        const seatPct = totalMax > 0 ? (totalAvailable / totalMax) * 100 : 100;

                        const seatColor = totalAvailable === 0
                            ? { text: 'text-rose-600', bg: 'bg-rose-50', border: 'border-rose-200', label: 'เต็มแล้ว' }
                            : seatPct <= 20
                                ? { text: 'text-rose-600', bg: 'bg-rose-50', border: 'border-rose-200', label: `เหลือ ${totalAvailable} ที่` }
                                : seatPct <= 50
                                    ? { text: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200', label: `เหลือ ${totalAvailable} ที่` }
                                    : { text: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200', label: `เหลือ ${totalAvailable} ที่` };

                        const rating = tour.averageRating || 0;
                        const reviewCount = tour.reviewCount || 0;

                        return (
                            <Link href={`/tours/${tour.id}`} key={tour.id}
                                className="group bg-white rounded-3xl border border-gray-100 overflow-hidden hover:shadow-2xl transition-all duration-500 flex flex-col h-full">
                                <div className="relative h-48 w-full">
                                    <Image src={mainImage} alt={tour.name} fill className="object-cover group-hover:scale-110 transition-transform duration-700" />
                                    <div className="absolute top-4 right-4 bg-white/80 backdrop-blur-md p-2 rounded-full text-gray-400 hover:text-red-500 transition-colors">
                                        <Heart className="w-4 h-4" />
                                    </div>
                                </div>

                                <div className="p-5 flex flex-col flex-1">
                                    <h3 className="font-bold text-gray-900 group-hover:text-[#00A99D] transition-colors mb-1 line-clamp-1">{tour.name}</h3>

                                    {/* Star Rating + Review Count */}
                                    <div className="flex items-center gap-1.5 mb-2">
                                        <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                                        <span className="text-xs font-black text-gray-900">
                                            {rating.toFixed(1)}
                                        </span>
                                        <span className="text-[10px] text-gray-400 font-bold">
                                            ({reviewCount} รีวิว)
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-1.5 text-gray-400 text-xs mb-4">
                                        <MapPin className="w-3 h-3" /> {tour.province || tour.location}
                                    </div>

                                    <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
                                        <div>
                                            <div className="flex items-center text-gray-400 text-[10px] font-bold uppercase mb-0.5">
                                                <Clock className="w-3 h-3 mr-1" /> {tour.duration}
                                            </div>
                                            <div className="text-[#00A99D] font-black text-lg">
                                                {Number(tour.price).toLocaleString()} ฿
                                            </div>
                                        </div>

                                        {/* Seat Availability Badge */}
                                        {hasSchedules && (
                                            <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-bold ${seatColor.bg} ${seatColor.border} ${seatColor.text}`}>
                                                <Users className="w-3 h-3" />
                                                <span>{seatColor.label}</span>
                                                {totalAvailable > 0 && seatPct <= 20 && (
                                                    <span className="relative flex h-1.5 w-1.5">
                                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                                                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-rose-500"></span>
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}
        </section>
    );
}