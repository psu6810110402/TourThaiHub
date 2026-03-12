"use client";

import Image from "next/image";
import Link from "next/link";
import { MapPin, Clock, Star, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { getImageUrl } from "@/lib/utils";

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
  const [imgSrc, setImgSrc] = useState<string>(() => getImageUrl(tour.images));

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

  const regionLabel = tour.region ? regionMap[tour.region] || tour.region : null;

  // Calculate available seats from schedules (sum of all future schedules)
  const totalAvailable = (tour.schedules || []).reduce((sum, sch) => {
    const available = Math.max(0, sch.maxSeats - sch.bookedSeats);
    return sum + available;
  }, 0);

  const totalMax = (tour.schedules || []).reduce((sum, sch) => sum + sch.maxSeats, 0);
  const hasSchedules = (tour.schedules || []).length > 0;
  const seatPercentage = totalMax > 0 ? (totalAvailable / totalMax) * 100 : 100;

  // Color coding for seats
  const getSeatColor = () => {
    if (totalAvailable === 0) return { text: 'text-rose-600', bg: 'bg-rose-50', border: 'border-rose-200', label: 'เต็มแล้ว' };
    if (seatPercentage <= 20) return { text: 'text-rose-600', bg: 'bg-rose-50', border: 'border-rose-200', label: `เหลือ ${totalAvailable} ที่` };
    if (seatPercentage <= 50) return { text: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200', label: `เหลือ ${totalAvailable} ที่` };
    return { text: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200', label: `เหลือ ${totalAvailable} ที่` };
  };

  const seatInfo = getSeatColor();
  const rating = tour.averageRating || 0;
  const reviewCount = tour.reviewCount || 0;

  return (
    <Link href={`/tours/${tour.id}`} className="block h-full">
      <Card className="group overflow-hidden border-0 shadow-md transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 bg-white flex flex-col h-full rounded-2xl">
        {/* Image Section */}
        <div className="relative h-60 w-full overflow-hidden">
          <Image
            src={imgSrc}
            alt={tour.name}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-110"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            onError={() => setImgSrc("https://images.unsplash.com/photo-1501179691627-eeaa65ea017c")}
          />

          <div className="absolute top-4 left-4 z-10">
            <div className="bg-white/90 backdrop-blur-md text-emerald-700 text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm flex items-center gap-1">
              <Star size={14} className="fill-emerald-500 text-emerald-500" />
              <span>{Number(rating).toFixed(1)} ({reviewCount})</span>
            </div>
          </div>

          <div className="absolute top-4 right-4 flex flex-col items-end gap-2 z-10">
            <div className="bg-emerald-600 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg uppercase tracking-wider">
              {tour.type.replace("_", " ")}
            </div>
            {regionLabel && (
              <div className="bg-orange-500 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg uppercase tracking-wider">
                {regionLabel}
              </div>
            )}
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60" />
        </div>

        {/* Content Section */}
        <div className="flex flex-col flex-grow p-6">
          <div className="flex items-center text-xs text-emerald-600 font-semibold mb-3 gap-1.5 uppercase tracking-wide">
            <MapPin size={14} strokeWidth={2.5} />
            <span>{tour.province || tour.location}</span>
          </div>

          <h3 className="text-lg font-extrabold text-gray-900 line-clamp-2 mb-3 leading-snug group-hover:text-emerald-600 transition-colors">
            {tour.name}
          </h3>

          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center gap-1.5 text-sm text-gray-500">
              <Clock size={16} className="text-gray-400" />
              <span>{tour.duration}</span>
            </div>
            {hasSchedules && (
              <div className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border text-[10px] font-bold ${seatInfo.bg} ${seatInfo.border} ${seatInfo.text}`}>
                <Users size={12} />
                <span>{seatInfo.label}</span>
              </div>
            )}
          </div>

          {/* Footer Section - Price & Action */}
          <div className="pt-5 border-t border-gray-100 flex items-end justify-between mt-auto">
            <div>
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest block mb-1">
                ราคาเริ่มต้น
              </span>
              <span className="text-2xl font-black text-emerald-700">
                {formattedPrice}
              </span>
            </div>
            <Button
              size="sm"
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 h-10 rounded-xl shadow-lg shadow-emerald-200 font-bold transition-all group-hover:px-7"
            >
              ดูรายละเอียด
            </Button>
          </div>
        </div>
      </Card>
    </Link>
  );
}
