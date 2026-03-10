"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Star, MapPin, Clock, Heart, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { toursApi } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";

const REGIONS = [
    { id: "NORTH", label: "ภาคเหนือ" },
    { id: "SOUTH", label: "ภาคใต้" },
    { id: "CENTRAL", label: "ภาคกลาง" },
    { id: "NORTHEAST", label: "ภาคอีสาน" },
];

export default function RegionalTours() {
    const [activeRegion, setActiveRegion] = useState(REGIONS[0].id);

    const { data: response, isLoading, isError } = useQuery({
        queryKey: ['tours', 'region', activeRegion],
        queryFn: () => toursApi.getTours({ region: activeRegion, limit: 4 }),
    });

    const tours = response?.data || [];

    return (
        <section className="py-16 px-6 max-w-7xl mx-auto w-full bg-slate-50 rounded-3xl mt-12 mb-12">
            <div className="flex flex-col items-center justify-center mb-10 text-center">
                <span className="text-[#00A99D] font-black text-xs uppercase tracking-[0.3em] mb-3 block">Discover Thailand</span>
                <h2 className="text-4xl font-black text-gray-900 tracking-tighter mb-4">เที่ยวไทยตามภาค</h2>
                <p className="text-gray-500 text-sm max-w-md font-medium leading-relaxed">
                    ค้นพบประสบการณ์ใหม่ในแต่ละภูมิภาคของประเทศไทย จัดเต็มทั้งเหนือ จรดใต้
                </p>
            </div>

            {/* Region Tabs */}
            <div className="flex justify-center mb-12 gap-2 flex-wrap">
                {REGIONS.map((region) => (
                    <button
                        key={region.id}
                        onClick={() => setActiveRegion(region.id)}
                        className={`px-6 py-2.5 rounded-full font-bold text-sm transition-all duration-300 ${activeRegion === region.id
                            ? "bg-[#00A99D] text-white shadow-md shadow-[#00A99D]/30"
                            : "bg-white text-gray-500 hover:text-[#00A99D] hover:bg-teal-50"
                            }`}
                    >
                        {region.label}
                    </button>
                ))}
            </div>

            {/* Loading & Error States */}
            {isLoading && (
                <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00A99D]"></div>
                </div>
            )}

            {isError && (
                <div className="text-center text-red-500 py-12 font-medium">
                    เกิดข้อผิดพลาดในการโหลดข้อมูลทัวร์
                </div>
            )}

            {!isLoading && !isError && tours.length === 0 && (
                <div className="text-center text-gray-400 py-12 font-medium">
                    ยังไม่มีทัวร์ในภาคนี้
                </div>
            )}

            {/* Tours Grid */}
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
                            <Link href={`/tours/${tour.id}`} key={tour.id} className="group bg-white rounded-3xl p-3 border border-gray-100 shadow-sm hover:shadow-xl hover:border-[#00A99D]/20 transition-all duration-500 flex flex-col h-full">
                                <div className="relative h-48 rounded-2xl overflow-hidden mb-4">
                                    <Image src={mainImage} alt={tour.name} fill className="object-cover transition-transform duration-700 group-hover:scale-110" />
                                    <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md p-2 rounded-full text-gray-400 hover:text-red-500 transition-colors shadow-sm">
                                        <Heart className="w-4 h-4" />
                                    </div>
                                </div>

                                <div className="px-2 flex flex-col flex-1">
                                    <h4 className="font-bold text-gray-900 leading-tight group-hover:text-[#00A99D] transition-colors line-clamp-2 mb-1">{tour.name}</h4>

                                    {/* Star Rating + Review Count */}
                                    <div className="flex items-center gap-1.5 mb-3">
                                        <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                                        <span className="text-xs font-black text-gray-900">
                                            {rating.toFixed(1)}
                                        </span>
                                        <span className="text-[10px] text-gray-400 font-bold">
                                            ({reviewCount} รีวิว)
                                        </span>
                                    </div>

                                    <div className="mt-auto space-y-2">
                                        <div className="flex items-center gap-1.5 text-gray-500 text-[11px] font-semibold">
                                            <MapPin className="w-3.5 h-3.5 text-[#00A99D]" /> {tour.location}
                                        </div>
                                        <div className="flex items-center gap-1.5 text-gray-500 text-[11px] font-semibold">
                                            <Clock className="w-3.5 h-3.5 text-[#00A99D]" /> {tour.duration}
                                        </div>
                                    </div>

                                    <div className="mt-4 pt-3 border-t border-gray-50 flex justify-between items-end">
                                        <div>
                                            <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-0.5">เริ่มต้น</p>
                                            <p className="text-lg font-black text-[#00A99D]">฿{tour.price.toLocaleString()}</p>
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

            <div className="flex justify-center mt-10">
                <Link href={`/tours?region=${activeRegion}`} className="bg-white border-2 border-gray-200 text-gray-600 hover:border-[#00A99D] hover:text-[#00A99D] px-8 py-3 rounded-xl font-bold text-sm transition-all shadow-sm flex items-center gap-2">
                    ดูทัวร์ทั้งหมดในภูมิภาคนี้
                </Link>
            </div>
        </section>
    );
}
