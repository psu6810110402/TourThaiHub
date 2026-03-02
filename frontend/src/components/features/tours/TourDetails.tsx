// ที่ยังไม่ได้ทำมีรายละเอียดบางส่วนเช่น โปรแกรมทัวร์
import { MapPin, Clock, Tag } from "lucide-react";

import WishlistButton from './WishlistButton';
import ReviewSection from './ReviewSection';

interface Tour {
  id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  image?: string;
  type?: string;
  category?: string;
  province?: string;
  region?: string;
  duration?: string;
  highlights?: string[];
  included?: string[];
  excluded?: string[];
}

interface TourDetailsProps {
  tour: Tour;
}

export function TourDetails({ tour }: TourDetailsProps) {
  return (
    <div className="space-y-6">
      <div className="aspect-video bg-muted rounded-lg">
        {tour.image && (
          <img
            src={tour.image}
            alt={tour.title}
            className="w-full h-full object-cover rounded-lg"
          />
        )}
      </div>
      <div>
        <h1 className="text-3xl font-bold">{tour.title}</h1>
        <p className="text-muted-foreground">{tour.location}</p>
      </div>
      <p>{tour.description}</p>
      <div className="flex items-center justify-between">
        <span className="text-2xl font-bold">
          ฿{tour.price.toLocaleString()}
        </span>
        <button className="px-6 py-3 bg-primary text-primary-foreground rounded-md">
          จองเลย
        </button>
      </div>

    </div>
  );
}