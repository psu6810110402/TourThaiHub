// ที่ยังไม่ได้ทำมีรายละเอียดบางส่วนเช่น โปรแกรมทัวร์
import { MapPin, Clock, Tag } from "lucide-react";
import Image from "next/image";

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
    <div className="space-y-8">
      {/* ภาพหลัก */}
      <div className="aspect-video bg-muted rounded-xl relative overflow-hidden shadow-sm">
        {tour.image && (
          <Image
            src={tour.image}
            alt={tour.title}
            fill
            className="object-cover transition-transform hover:scale-105 duration-500"
          />
        )}
      </div>

      {/* ข้อมูลพื้นฐาน */}
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2 mb-2">
          {tour.category && (
            <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full flex items-center gap-1">
              <Tag className="w-3 h-3" /> {tour.category}
            </span>
          )}
          {tour.type && (
            <span className="px-3 py-1 bg-purple-100 text-purple-800 text-xs font-semibold rounded-full">
              {tour.type}
            </span>
          )}
        </div>

        <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
          {tour.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
          <div className="flex items-center gap-1">
            <MapPin className="w-4 h-4" />
            <span>
              {tour.location}{" "}
              {tour.province ? `(${tour.province}, ${tour.region})` : ""}
            </span>
          </div>
          {tour.duration && (
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{tour.duration}</span>
            </div>
          )}
        </div>
      </div>

      {/* รายละเอียด */}
      <div className="prose max-w-none text-gray-700">
        <p className="whitespace-pre-line">{tour.description}</p>
      </div>

      {/* โปรแกรม (Highlights, Included, Excluded) */}
      {(tour.highlights?.length ||
        tour.included?.length ||
        tour.excluded?.length) && (
        <div className="grid md:grid-cols-2 gap-8 pt-6 border-t">
          {tour.highlights && tour.highlights.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xl font-semibold text-gray-900">
                ไฮไลท์ของทัวร์
              </h3>
              <ul className="list-disc pl-5 space-y-1 text-gray-700">
                {tour.highlights.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-6">
            {tour.included && tour.included.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-green-700">
                  สิ่งที่รวมในแพ็กเกจ
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-gray-700">
                  {tour.included.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {tour.excluded && tour.excluded.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-red-700">
                  สิ่งที่ไม่รวมในแพ็กเกจ
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-gray-700">
                  {tour.excluded.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* จองเลย */}
      <div className="flex flex-col sm:flex-row items-center justify-between p-6 bg-gray-50 rounded-xl border">
        <div className="mb-4 sm:mb-0">
          <span className="text-sm text-gray-500">ราคาเริ่มต้นผู้ใหญ่</span>
          <div className="text-3xl font-bold text-blue-600">
            ฿{tour.price.toLocaleString()}
          </div>
        </div>
        <button className="w-full sm:w-auto px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md transition-colors">
          ดูรอบเวลาและจองเลย
        </button>
      </div>
    </div>
  );
}
