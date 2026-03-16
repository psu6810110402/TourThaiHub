"use client";

import Image from "next/image";
import Link from "next/link";
import { MapPin, Clock, Star, Users, Heart } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { getImageUrl } from "@/lib/utils";
import { useWishlist } from "@/hooks/useWishlist";
import { useUser } from "@/hooks/useUser";
import { useRouter } from "next/navigation";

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
  tour: Tour;
}

export function TourCard({ tour }: TourCardProps) {
  const [imgSrc, setImgSrc] = useState<string>(() => {
    const defaultUrl =
      "https://images.unsplash.com/photo-1537953391147-f459c0ec2ad1";
    const parsed = getImageUrl(tour.images);
    // If getImageUrl somehow returns a broken or empty string, force default
    return parsed &&
      parsed !== "" &&
      parsed !== "https://images.unsplash.com/photo-1501179691627-eeaa65ea017c"
      ? parsed
      : defaultUrl;
  });

  const formattedPrice = new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    minimumFractionDigits: 0,
  }).format(tour.price);

  const regionMap: Record<string, string> = {
    NORTH: "ภาคเหนือ",
    SOUTH: "ภาคใต้",
    CENTRAL: "ภาคกลาง",
    NORTHEAST: "ภาคอีสาน",
  };

  const regionLabel = tour.region
    ? regionMap[tour.region] || tour.region
    : null;

  // Calculate available seats from schedules (sum of all future schedules)
  const totalAvailable = (tour.schedules || []).reduce((sum, sch) => {
    const available = Math.max(0, sch.maxSeats - sch.bookedSeats);
    return sum + available;
  }, 0);

  const totalMax = (tour.schedules || []).reduce(
    (sum, sch) => sum + sch.maxSeats,
    0,
  );
  const hasSchedules = (tour.schedules || []).length > 0;
  const seatPercentage = totalMax > 0 ? (totalAvailable / totalMax) * 100 : 100;

  // Color coding for seats
  const getSeatColor = () => {
    if (totalAvailable === 0)
      return {
        text: "text-rose-600",
        bg: "bg-rose-50",
        border: "border-rose-200",
        label: "เต็มแล้ว",
      };
    if (seatPercentage <= 20)
      return {
        text: "text-rose-600",
        bg: "bg-rose-50",
        border: "border-rose-200",
        label: `เหลือ ${totalAvailable} ที่`,
      };
    if (seatPercentage <= 50)
      return {
        text: "text-amber-600",
        bg: "bg-amber-50",
        border: "border-amber-200",
        label: `เหลือ ${totalAvailable} ที่`,
      };
    return {
      text: "text-emerald-600",
      bg: "bg-emerald-50",
      border: "border-emerald-200",
      label: `เหลือ ${totalAvailable} ที่`,
    };
  };

  const seatInfo = getSeatColor();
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

  return (
    <Link
      href={`/tours/${tour.id}`}
      className="block h-full cursor-pointer h-[400px]"
    >
      <Card className="group overflow-hidden border border-slate-100 shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1 bg-white flex flex-col h-full rounded-2xl">
        {/* Image Section */}
        <div className="relative h-56 w-full overflow-hidden flex-shrink-0">
          <Image
            src={imgSrc}
            alt={tour.name}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            onError={() =>
              setImgSrc(
                "https://images.unsplash.com/photo-1537953391147-f459c0ec2ad1",
              )
            }
          />

          {/* Wishlist Button - Top Left */}
          <button
            onClick={handleWishlistClick}
            disabled={isMutating}
            className={`absolute top-4 left-4 z-20 p-3.5 rounded-full backdrop-blur-md transition-all duration-300 shadow-md ${
              isWishlisted 
                ? "bg-rose-500 text-white" 
                : "bg-white/80 text-slate-600 hover:bg-white hover:text-rose-500"
            } ${isMutating ? "opacity-70 cursor-not-allowed animate-heartbeat" : "active:scale-95 hover:scale-110"}`}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart 
              size={22} 
              className={isWishlisted ? "fill-white" : "fill-transparent"} 
            />
          </button>

          {/* Rating Badge - Top Left (Moved below or next) */}
          {reviewCount > 0 && (
            <div className="absolute top-4 left-14 z-10">
              <div className="bg-white/95 backdrop-blur-md text-emerald-700 text-xs font-bold px-2.5 py-1 rounded-lg shadow-sm flex items-center gap-1 border border-white/20">
                <Star size={12} className="fill-emerald-500 text-emerald-500" />
                <span>
                  {Number(rating).toFixed(1)}{" "}
                  <span className="text-slate-400 font-medium">
                    ({reviewCount})
                  </span>
                </span>
              </div>
            </div>
          )}

          {/* Type & Region Badges - Top Right */}
          <div className="absolute top-4 right-4 flex flex-col items-end gap-1.5 z-10">
            <div className="bg-emerald-600/95 backdrop-blur-sm text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-md uppercase tracking-wide">
              {tour.type === "ONE_DAY" ? "ทัวร์วันเดียว" : "แพ็คเกจ"}
            </div>
            {regionLabel && (
              <div className="bg-orange-500/95 backdrop-blur-sm text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-md uppercase tracking-wide">
                {regionLabel}
              </div>
            )}
          </div>
        </div>

        {/* Content Section */}
        <div className="flex flex-col flex-grow p-5 bg-white">
          <div className="flex items-center text-[11px] text-emerald-600 font-bold mb-2 gap-1.5 uppercase tracking-wide line-clamp-1">
            <MapPin size={12} strokeWidth={2.5} />
            <span>{tour.province || tour.location}</span>
          </div>

          <h3 className="text-[17px] font-black text-slate-900 line-clamp-2 mb-3 leading-snug group-hover:text-emerald-700 transition-colors">
            {tour.name}
          </h3>

          <div className="flex items-center gap-4 mt-auto mb-4">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium bg-slate-50 px-2 py-1 rounded-md">
              <Clock size={12} className="text-slate-400" />
              <span>{tour.duration}</span>
            </div>
            {hasSchedules && (
              <div
                className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-bold ${seatInfo.bg} ${seatInfo.text}`}
              >
                <Users size={12} />
                <span>{seatInfo.label}</span>
              </div>
            )}
          </div>

          {/* Footer Section - Price & Action */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between mt-auto">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block mb-0.5">
                ราคาเริ่มต้น
              </span>
              <span className="text-xl font-black text-slate-900">
                {formattedPrice}
              </span>
            </div>
            <Button
              size="sm"
              variant="default"
              className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-200 font-bold transition-all"
            >
              ดูรายละเอียด
            </Button>
          </div>
        </div>
      </Card>
    </Link>
  );
}
