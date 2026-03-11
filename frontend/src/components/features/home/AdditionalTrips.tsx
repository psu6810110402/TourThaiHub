"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Star, MapPin, Heart, ChevronLeft, ChevronRight, Clock, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { toursApi } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";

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
                    {tours.map((tour: any) => {
                        const mainImage = getImageUrl(tour.images);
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
                            <Link href={`/tours/${tour.id}`} key={`more-${tour.id}`} className="bg-white rounded-[1.5rem] p-3.5 border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 group cursor-pointer flex flex-col h-full">
                                <div className="relative h-44 rounded-2xl overflow-hidden mb-4">
                                    <Image src={mainImage} alt={tour.name} fill className="object-cover group-hover:scale-110 transition-transform duration-500" />
                                    <div className="absolute top-3 right-3 bg-white/90 backdrop-blur p-2 rounded-full text-gray-400 hover:text-red-500 transition-colors z-10 shadow-sm"><Heart className="w-4 h-4" /></div>
                                </div>
                                <div className="px-1.5 flex flex-col flex-1">
                                    <h3 className="font-bold text-lg text-gray-900 mb-1 line-clamp-1">{tour.name}</h3>

                                    {/* Star + Review Count */}
                                    <div className="flex items-center gap-1.5 text-xs mb-2">
                                        <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400 shrink-0" />
                                        <span className="font-bold text-gray-900">{rating.toFixed(1)}</span>
                                        <span className="text-gray-400 font-bold">({reviewCount} รีวิว)</span>
                                    </div>

                                    <div className="flex items-center gap-1.5 text-gray-500 text-xs mb-3">
                                        <MapPin className="w-3.5 h-3.5 shrink-0 text-gray-400" />
                                        <span className="truncate">{tour.province || tour.location}</span>
                                    </div>

                                    <div className="flex items-center text-gray-600 text-xs mb-4 mt-auto">
                                        <Clock className="w-3.5 h-3.5 text-[#00A99D] mr-1.5 shrink-0" />
                                        <span>{tour.duration}</span>
                                    </div>

                                    {/* Seat Badge - above price */}
                                    {hasSchedules && (
                                        <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-bold w-fit mb-2 ${seatColor.bg} ${seatColor.border} ${seatColor.text}`}>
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

                                    <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                                        <div className="text-gray-400 text-[11px] font-medium">ราคาเริ่มต้น</div>
                                        <div className="text-[#00A99D] font-bold text-lg">{Number(tour.price).toLocaleString()} ฿</div>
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