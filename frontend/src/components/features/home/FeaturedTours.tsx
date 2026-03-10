"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { Star, MapPin, Heart, Clock, ArrowRight, Users, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence, PanInfo } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { toursApi } from "@/lib/api";
import { getImageUrl } from "@/lib/utils";

function getSeatInfo(tour: any) {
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
    return { hasSchedules, totalAvailable, seatPct, seatColor };
}

export default function FeaturedTours() {
    const { data: response, isLoading } = useQuery({
        queryKey: ['tours', 'featured'],
        queryFn: () => toursApi.getTours({ limit: 12 }),
    });

    const allTours = response?.data || [];
    // ซ้าย carousel: เน้นทัวร์ที่เป็นทัวร์พิเศษ (PREMIUM)
    const premiumTours = allTours.filter((t: any) => t.type === 'PREMIUM');
    const isActuallyPremium = premiumTours.length > 0;
    const carouselTours = isActuallyPremium ? premiumTours : allTours.slice(0, 3);

    // ขวา grid: ทัวร์อื่นๆ (ที่ไม่ใช่ตัวที่แสดงใน carousel ไปแล้ว)
    const carouselIds = new Set(carouselTours.map((t: any) => t.id));
    const gridTours = allTours.filter((t: any) => !carouselIds.has(t.id)).slice(0, 4);

    const [currentIndex, setCurrentIndex] = useState(0);
    const autoPlayRef = useRef<NodeJS.Timeout | null>(null);
    const totalSlides = carouselTours.length;

    const startAutoPlay = useCallback(() => {
        if (autoPlayRef.current) clearInterval(autoPlayRef.current);
        if (totalSlides <= 1) return;
        autoPlayRef.current = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % totalSlides);
        }, 5000);
    }, [totalSlides]);

    const stopAutoPlay = useCallback(() => {
        if (autoPlayRef.current) {
            clearInterval(autoPlayRef.current);
            autoPlayRef.current = null;
        }
    }, []);

    useEffect(() => {
        startAutoPlay();
        return () => stopAutoPlay();
    }, [startAutoPlay, stopAutoPlay]);

    const goToSlide = (index: number) => {
        setCurrentIndex(index);
        stopAutoPlay();
        startAutoPlay();
    };

    const goNext = () => goToSlide((currentIndex + 1) % totalSlides);
    const goPrev = () => goToSlide((currentIndex - 1 + totalSlides) % totalSlides);

    if (isLoading) {
        return (
            <section className="py-12 px-6 max-w-7xl mx-auto w-full bg-white">
                <div className="mb-12">
                    <span className="text-[#00A99D] font-black text-xs uppercase tracking-[0.3em] mb-3 block">Top Destinations</span>
                    <h2 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tighter">ทัวร์แนะนำยอดฮิต</h2>
                </div>
                <div className="flex flex-col lg:flex-row gap-10 items-stretch">
                    <div className="w-full lg:w-1/2 rounded-[3rem] bg-gray-200 animate-pulse min-h-[550px]" />
                    <div className="w-full lg:w-1/2 grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="bg-white rounded-[2.5rem] p-4 border border-gray-100 h-72 animate-pulse">
                                <div className="h-44 bg-gray-200 rounded-[2rem] mb-5" />
                                <div className="h-4 bg-gray-200 w-3/4 mb-2 rounded" />
                                <div className="h-3 bg-gray-200 w-1/2 rounded" />
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        );
    }

    if (allTours.length === 0) return null;

    const currentTour = carouselTours[currentIndex];
    if (!currentTour) return null;

    const currentImage = getImageUrl(currentTour.images);
    const rating = currentTour.averageRating || 0;
    const reviewCount = currentTour.reviewCount || 0;
    const { hasSchedules, totalAvailable, seatPct, seatColor } = getSeatInfo(currentTour);

    return (
        <section className="py-12 px-6 max-w-7xl mx-auto w-full bg-white">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
                <div>
                    <span className="text-[#00A99D] font-black text-xs uppercase tracking-[0.3em] mb-3 block">Top Destinations</span>
                    <h2 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tighter">ทัวร์แนะนำยอดฮิต</h2>
                </div>
                <p className="text-gray-400 text-sm max-w-[280px] font-medium leading-relaxed">
                    คัดสรรประสบการณ์การเดินทางที่มียอดจองสูงสุดเพื่อคุณโดยเฉพาะ
                </p>
            </div>

            <div className="flex flex-col lg:flex-row gap-10 items-stretch">
                {/* ===== ฝั่งซ้าย: Carousel (PREMIUM tours) ===== */}
                <div className="w-full lg:w-1/2 relative group/carousel rounded-[3rem] overflow-hidden shadow-2xl min-h-[550px]">
                    {/* Slides */}
                    <div className="absolute inset-0">
                        <AnimatePresence initial={false} mode="wait">
                            <motion.div
                                key={currentIndex}
                                initial={{ opacity: 0, x: 50 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -50 }}
                                transition={{ duration: 0.5, ease: "easeInOut" }}
                                className="absolute inset-0"
                                drag="x"
                                dragConstraints={{ left: 0, right: 0 }}
                                onDragEnd={(e: any, info: PanInfo) => {
                                    if (info.offset.x > 100) goPrev();
                                    else if (info.offset.x < -100) goNext();
                                }}
                            >
                                <Image
                                    src={getImageUrl(currentTour.images)}
                                    alt={currentTour.name}
                                    fill
                                    className="object-cover pointer-events-none"
                                    priority
                                />
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    {/* Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent z-20" />

                    {/* Premium Badge */}
                    {currentTour.type === 'PREMIUM' && (
                        <div className="absolute top-8 left-8 z-30">
                            <div className="bg-gradient-to-r from-[#00A99D] to-emerald-500 backdrop-blur-md border border-white/20 px-5 py-2 rounded-full shadow-lg shadow-teal-500/20">
                                <span className="text-white text-[11px] font-black uppercase tracking-widest flex items-center gap-2">
                                    <Star className="w-3.5 h-3.5 fill-white text-white" /> Premium Tour
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Non-premium badge for fallback tours in carousel */}
                    {!isActuallyPremium && (
                        <div className="absolute top-8 left-8 z-30">
                            <div className="bg-[#1E293B]/60 backdrop-blur-md border border-white/10 px-4 py-1.5 rounded-full">
                                <span className="text-white text-[10px] font-black uppercase tracking-widest">
                                    Hot Pick
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Navigation Arrows - always visible */}
                    {totalSlides > 1 && (
                        <>
                            <button
                                onClick={goPrev}
                                className="absolute left-5 top-1/2 -translate-y-1/2 z-30 bg-white/20 hover:bg-white/40 backdrop-blur-md p-3 rounded-full text-white transition-all border border-white/30 shadow-lg"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                            <button
                                onClick={goNext}
                                className="absolute right-5 top-1/2 -translate-y-1/2 z-30 bg-white/20 hover:bg-white/40 backdrop-blur-md p-3 rounded-full text-white transition-all border border-white/30 shadow-lg"
                            >
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </>
                    )}

                    {/* Content */}
                    <div className="absolute bottom-0 left-0 right-0 p-8 md:p-10 z-30">
                        <h3 className="text-4xl md:text-5xl font-black text-white mb-2 tracking-tighter leading-none">
                            {currentTour.name}
                        </h3>

                        <div className="flex items-center gap-1.5 mb-4">
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-white font-black text-sm">{rating.toFixed(1)}</span>
                            <span className="text-white/60 text-xs font-bold">({reviewCount} รีวิว)</span>
                        </div>

                        <div className="flex items-center flex-wrap gap-4 mb-6 text-white/80">
                            <div className="flex items-center gap-1.5 text-sm font-bold">
                                <MapPin className="w-4 h-4 text-[#00A99D]" /> {currentTour.province || currentTour.location}
                            </div>
                            <div className="flex items-center gap-1.5 text-sm font-bold">
                                <Clock className="w-4 h-4 text-[#00A99D]" /> {currentTour.duration}
                            </div>
                            {hasSchedules && (
                                <div className={`flex items-center gap-1 px-3 py-1 rounded-full border text-xs font-bold bg-white/10 border-white/20 ${totalAvailable === 0 ? 'text-rose-300' : seatPct <= 20 ? 'text-rose-300' : seatPct <= 50 ? 'text-amber-300' : 'text-emerald-300'}`}>
                                    <Users className="w-3.5 h-3.5" />
                                    <span>{seatColor.label}</span>
                                </div>
                            )}
                        </div>

                        <div className="flex items-end justify-between flex-wrap gap-4">
                            <div>
                                <p className="text-white/50 text-[10px] font-bold uppercase tracking-widest mb-1">เริ่มต้นเพียง</p>
                                <p className="text-4xl font-black text-white">{Number(currentTour.price).toLocaleString()} ฿</p>
                            </div>
                            <Link
                                href={`/tours/${currentTour.id}`}
                                className="bg-[#00A99D] hover:bg-white hover:text-[#00A99D] text-white px-8 py-4 rounded-2xl font-black text-sm transition-all flex items-center gap-2 group/btn shadow-lg"
                            >
                                จองตอนนี้ <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                            </Link>
                        </div>
                    </div>

                    {/* Dot indicators */}
                    {totalSlides > 1 && (
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
                            {carouselTours.map((_: any, idx: number) => (
                                <button
                                    key={idx}
                                    onClick={() => goToSlide(idx)}
                                    className={`transition-all duration-300 rounded-full ${idx === currentIndex ? 'w-8 h-2 bg-[#00A99D]' : 'w-2 h-2 bg-white/40 hover:bg-white/70'}`}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {/* ===== ฝั่งขวา: Grid Cards ===== */}
                <div className="w-full lg:w-1/2 grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {gridTours.map((tour: any) => {
                        const img = getImageUrl(tour.images);
                        const { hasSchedules: hs, seatColor: sc } = getSeatInfo(tour);
                        const r = tour.averageRating || 0;
                        const rc = tour.reviewCount || 0;

                        return (
                            <Link href={`/tours/${tour.id}`} key={tour.id} className="group bg-white rounded-[2.5rem] p-4 border border-gray-100 shadow-sm hover:shadow-xl hover:border-[#00A99D]/20 transition-all duration-500 flex flex-col h-full">
                                <div className="relative h-44 rounded-[2rem] overflow-hidden mb-4">
                                    <Image src={img} alt={tour.name} fill className="object-cover transition-transform duration-700 group-hover:scale-110" />
                                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md p-2.5 rounded-full text-gray-400 hover:text-red-500 transition-colors shadow-sm">
                                        <Heart className="w-3.5 h-3.5" />
                                    </div>
                                    <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-full">
                                        <span className="text-white text-[10px] font-black">{Number(tour.price).toLocaleString()} ฿</span>
                                    </div>
                                </div>

                                <div className="px-2 flex flex-col flex-1">
                                    <h4 className="font-bold text-gray-900 leading-tight group-hover:text-[#00A99D] transition-colors line-clamp-1 mb-1">{tour.name}</h4>

                                    <div className="flex items-center gap-1.5 mb-2">
                                        <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                                        <span className="text-[10px] font-black text-gray-900">{r.toFixed(1)}</span>
                                        <span className="text-[10px] text-gray-400 font-bold">({rc} รีวิว)</span>
                                    </div>

                                    <div className="flex items-center gap-1.5 text-gray-400 text-[10px] font-bold uppercase tracking-tight mt-auto pt-2">
                                        <MapPin className="w-3 h-3 text-[#00A99D]" /> {tour.province || tour.location}
                                    </div>

                                    {hs && (
                                        <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full border text-[9px] font-bold w-fit mt-2 ${sc.bg} ${sc.border} ${sc.text}`}>
                                            <Users className="w-2.5 h-2.5" />
                                            <span>{sc.label}</span>
                                        </div>
                                    )}
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}