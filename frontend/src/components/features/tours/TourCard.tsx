import Image from "next/image";
import Link from "next/link";
import { MapPin, Clock, Star, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getImageUrl } from "@/lib/utils";

// Define Tour type locally for now, or import from shared types if available
export interface Tour {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: string; // e.g., "1 Day"
  location: string;
  images: string[] | string; // Mixed type handling in getImageUrl
  type: string;
  region?: string;
  province?: string;
  reviewCount?: number;
  averageRating?: number;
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
  const imageUrl = getImageUrl(tour.images);

  // Format price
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

  return (
    <Link href={`/tours/${tour.id}`}>
      <Card className="group overflow-hidden border-0 shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-1 bg-white flex flex-col h-full cursor-pointer">
        {/* Image Section */}
        <div className="relative h-56 w-full overflow-hidden">
          <Image
            src={imageUrl}
            alt={tour.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          <div className="absolute top-3 right-3 flex flex-col items-end gap-1 z-10">
            <div className="bg-emerald-600/90 backdrop-blur-sm text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
              {tour.type === "ONE_DAY" ? "ทัวร์วันเดียว" : "แพ็คเกจ"}
            </div>
            {regionLabel && (
              <div className="bg-orange-500/90 backdrop-blur-sm text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-md uppercase tracking-wider">
                {regionLabel}
              </div>
            )}
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>

        {/* Content Section */}
        <div className="flex flex-col flex-grow p-5">
          <h3 className="text-xl font-bold text-gray-900 line-clamp-2 mb-2 group-hover:text-emerald-700 transition-colors">
            {tour.name}
          </h3>

          {/* Star Rating + Review Count */}
          <div className="flex items-center gap-1.5 mb-2">
            <Star size={14} className="fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-black text-gray-900">
              {rating.toFixed(1)}
            </span>
            <span className="text-xs text-gray-400 font-bold">
              ({reviewCount} รีวิว)
            </span>
          </div>

          <div className="flex items-center text-sm text-emerald-600 font-medium mb-2 gap-1 line-clamp-1">
            <MapPin size={16} />
            <span>{tour.location}</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-500 mb-4 mt-auto">
            <Clock size={16} className="text-emerald-500" />
            <span>{tour.duration}</span>
          </div>

          {/* Footer Section - Price & Seats */}
          <div className="pt-4 border-t border-gray-100 flex items-center justify-between mt-auto">
            <div>
              <span className="text-xs text-gray-400 font-medium block">
                ราคาเริ่มต้น
              </span>
              <span className="text-lg font-bold text-emerald-700">
                {formattedPrice}
              </span>
            </div>

            {/* Available Seats Badge */}
            {hasSchedules && (
              <div
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold ${seatInfo.bg} ${seatInfo.border} ${seatInfo.text}`}
              >
                <Users size={12} />
                <span>{seatInfo.label}</span>
                {totalAvailable > 0 && seatPercentage <= 20 && (
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}
