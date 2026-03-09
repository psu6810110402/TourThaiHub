import Image from "next/image";
import { MapPin, Clock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

// Define Tour type locally for now, or import from shared types if available
export interface Tour {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: string; // e.g., "1 Day"
  location: string;
  images: string[]; // JSON string array from DB
  type: string;
  region?: string;
  province?: string;
}

interface TourCardProps {
  tour: Tour;
}

export function TourCard({ tour }: TourCardProps) {
  // Parse images if they come as string, or use directly if array
  let imageUrl = "https://placehold.co/600x400?text=No+Image";
  if (Array.isArray(tour.images) && tour.images.length > 0) {
    imageUrl = tour.images[0];
  } else if (typeof tour.images === "string") {
    try {
      const parsed = JSON.parse(tour.images);
      if (parsed.length > 0) imageUrl = parsed[0];
    } catch {
      // console.error("Failed to parse tour images");
    }
  }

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

  const regionLabel = tour.region ? regionMap[tour.region] || tour.region : null;

  return (
    <Card className="group overflow-hidden border-0 shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-1 bg-white flex flex-col h-full">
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
            {tour.type.replace("_", " ")}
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
        <div className="flex items-center text-sm text-emerald-600 font-medium mb-2 gap-1 line-clamp-1">
          <MapPin size={16} />
          <span>{tour.province || tour.location}</span>
        </div>

        <h3 className="text-xl font-bold text-gray-900 line-clamp-2 mb-2 group-hover:text-emerald-700 transition-colors">
          {tour.name}
        </h3>

        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4 mt-auto">
          <Clock size={16} className="text-emerald-500" />
          <span>{tour.duration}</span>
        </div>

        {/* Footer Section - Price & Action */}
        <div className="pt-4 border-t border-gray-100 flex items-center justify-between mt-auto">
          <div>
            <span className="text-xs text-gray-400 font-medium block">
              ราคาเริ่มต้น
            </span>
            <span className="text-lg font-bold text-emerald-700">
              {formattedPrice}
            </span>
          </div>
          <Button
            size="sm"
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 rounded-full shadow-md shadow-emerald-200"
            asChild
          >
            {/* Link to detail page if we had one */}
            <span>ดูรายละเอียด</span>
          </Button>
        </div>
      </div>
    </Card>
  );
}
