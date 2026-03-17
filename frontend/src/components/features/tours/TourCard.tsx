// frontend/src/components/features/tours/TourCard.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { Clock, Star, Users, Briefcase, MapPin, Heart } from "lucide-react";
import { useState } from "react";
import { getImageUrl } from "@/lib/utils";
import { useWishlist } from "@/hooks/useWishlist";
import { useUser } from "@/hooks/useUser";
import { useRouter } from "next/navigation";
import { THAI_PROVINCES } from "@/lib/thai-provinces";

export interface Tour {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: string;
  location: string;
  images: string | string[];
  type: string;
  region?: string;
  province?: string;
  averageRating?: number;
  reviewCount?: number;
  schedules?: {
    id: string;
    maxSeats: number;
    bookedSeats: number;
    startDate?: string;
    endDate?: string;
  }[];
}

interface TourCardProps {
  tour?: Tour;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

export function TourCard({ tour, isLoading, isError, onRetry }: TourCardProps) {
  const [imgSrc, setImgSrc] = useState<string>(() => {
    const defaultUrl = "https://images.unsplash.com/photo-1537953391147-f459c0ec2ad1";
    const parsed = tour ? getImageUrl(tour.images) : null;
    return parsed && parsed !== "" && parsed !== "https://images.unsplash.com/photo-1501179691627-eeaa65ea017c"
      ? parsed
      : defaultUrl;
  });

  if (isLoading) {
    return (
      <div className="group bg-white rounded-[2.5rem] p-4 border border-gray-100 shadow-sm h-full flex flex-col min-h-[300px] animate-pulse">
        <div className="w-full h-44 bg-slate-200 rounded-[2rem] mb-4"></div>
        <div className="px-2 flex flex-col flex-1">
          <div className="w-3/4 h-6 bg-slate-200 rounded-md mb-3"></div>
          <div className="w-1/2 h-4 bg-slate-200 rounded-md mb-4"></div>
          <div className="mt-auto space-y-2">
            <div className="w-full h-4 bg-slate-200 rounded-md"></div>
            <div className="w-2/3 h-4 bg-slate-200 rounded-md"></div>
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="group bg-rose-50 rounded-[2.5rem] p-4 border border-rose-100 shadow-sm h-full flex flex-col items-center justify-center min-h-[300px] text-center space-y-4">
        <div className="w-16 h-16 bg-rose-100 text-rose-500 rounded-full flex items-center justify-center mb-2">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        </div>
        <p className="text-sm font-bold text-rose-600">เกิดข้อผิดพลาดในการโหลดข้อมูลทัวร์</p>
        {onRetry && (
          <button onClick={onRetry} className="px-6 py-2 bg-rose-500 text-white text-xs font-black rounded-full hover:bg-rose-600 transition-colors shadow-sm active:scale-95">
            ลองใหม่
          </button>
        )}
      </div>
    );
  }

  if (!tour) return null;

  const rating = tour.averageRating || 0;
  const reviewCount = tour.reviewCount || 0;

  const { user } = useUser();
  const { isInWishlist, addToWishlist, removeFromWishlist, isMutating } = useWishlist();
  const router = useRouter();

  const isWishlisted = isInWishlist(tour.id);

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      router.push("/login?callbackUrl=" + window.location.pathname);
      return;
    }

    if (isWishlisted) {
      removeFromWishlist(tour.id);
    } else {
      addToWishlist(tour.id);
    }
  };

  // Seat Info Calculation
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

  return (
    <Link href={`/tours/${tour.id}`} className="group bg-white rounded-[2.5rem] p-4 border border-gray-100 shadow-sm hover:shadow-xl hover:border-[#00A99D]/20 transition-all duration-500 flex flex-col h-full">
      {/* Image Area */}
      <div className="relative h-44 rounded-[2rem] overflow-hidden mb-4">
        <Image 
          src={imgSrc} 
          alt={tour.name} 
          fill 
          className="object-cover transition-transform duration-700 group-hover:scale-110" 
          onError={() => setImgSrc("https://images.unsplash.com/photo-1537953391147-f459c0ec2ad1")}
        />

        {/* Wishlist Button Overlay */}
        <button
          onClick={handleWishlistClick}
          disabled={isMutating}
          className={`absolute top-4 left-4 z-20 p-2.5 rounded-full backdrop-blur-md transition-all duration-300 shadow-md ${
            isWishlisted 
              ? "bg-rose-500 text-white" 
              : "bg-white/80 text-slate-600 hover:bg-white hover:text-rose-500"
          } ${isMutating ? "opacity-70 cursor-not-allowed" : "active:scale-95 hover:scale-110"}`}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart 
            size={18} 
            className={isWishlisted ? "fill-white" : "fill-transparent"} 
          />
        </button>

        {/* Price Badge Overlay */}
        <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-full">
          <span className="text-white text-[10px] font-black">{tour.price.toLocaleString()} ฿</span>
        </div>
      </div>

      {/* Content Area */}
      <div className="px-2 flex flex-col flex-1">
        <h4 className="font-bold text-gray-900 leading-tight group-hover:text-[#00A99D] transition-colors line-clamp-2 mb-2 h-10">
          {tour.name}
        </h4>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mb-3">
          <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
          <span className="text-xs font-black text-gray-900">{rating.toFixed(1)}</span>
          <span className="text-[10px] text-gray-400 font-bold">({reviewCount} รีวิว)</span>
        </div>

        {/* Essential Info */}
        <div className="mt-auto space-y-2">
          <div className="flex items-center gap-1.5 text-gray-500 text-[11px] font-semibold">
            <MapPin className="w-3.5 h-3.5 text-[#00A99D]" /> 
            {THAI_PROVINCES.find(p => p.value === tour.province)?.name || tour.province || tour.location}
          </div>
          <div className="flex items-center gap-1.5 text-gray-500 text-[11px] font-semibold">
            <Clock className="w-3.5 h-3.5 text-[#00A99D]" /> 
            {tour.duration}
          </div>
        </div>

        {/* Seat Badge */}
        {hasSchedules && (
          <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-bold w-fit mt-3 ${seatColor.bg} ${seatColor.border} ${seatColor.text}`}>
            <Users className="w-3 h-3" />
            <span>{seatColor.label}</span>
          </div>
        )}
      </div>
    </Link>
  );
}
