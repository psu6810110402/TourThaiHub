"use client";
import { useState, useMemo } from "react";
import {
  MapPin,
  Clock,
  Tag,
  CheckCircle2,
  XCircle,
  Calendar,
  Info,
  Utensils,
  ChevronRight,
  Heart,
  Share2,
  Star,
  Filter, // added
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useBookingStore, ScheduleDetails } from "@/stores/useBookingStore";
import TourHero from "./TourHero";
import { getImageUrl } from "@/lib/utils";
import ReviewSection from "./ReviewSection";

interface ItineraryItem {
  time: string;
  activity: string;
}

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
  itinerary?: ItineraryItem[];
  images?: string[];
  foodDetail?: string;
  schedules?: ScheduleDetails[];
}

interface TourDetailsProps {
  tour: any; // Using any for now to facilitate mock data variety
}

export function TourDetails({ tour }: TourDetailsProps) {
  const router = useRouter();
  const initBooking = useBookingStore((state) => state.initBooking);
  const [selectedMonth, setSelectedMonth] = useState<string>("all");

  const availableMonths = useMemo(() => {
    if (!tour.schedules) return [];
    const months = new Set<string>();
    tour.schedules.forEach((s: any) => {
      const d = new Date(s.startDate);
      months.add(
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      );
    });
    return Array.from(months).sort();
  }, [tour.schedules]);

  const formatMonth = (yyyyMm: string) => {
    const [y, m] = yyyyMm.split("-");
    const date = new Date(parseInt(y), parseInt(m) - 1, 1);
    return date.toLocaleDateString("th-TH", { month: "long", year: "numeric" });
  };

  const filteredSchedules = useMemo(() => {
    if (!tour.schedules) return [];
    const withSeats = tour.schedules.map((s: any) => ({
      ...s,
      availableSeats:
        s.availableSeats !== undefined
          ? s.availableSeats
          : s.maxSeats - (s.bookedSeats || 0),
    }));

    if (selectedMonth === "all") return withSeats;
    return withSeats.filter((s: any) => {
      const d = new Date(s.startDate);
      const m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      return m === selectedMonth;
    });
  }, [tour.schedules, selectedMonth]);

  // Mock itinerary if not provided for visual consistency in demo
  const displayItinerary = tour.itinerary || [
    {
      time: "08:00 น.",
      activity: "รวมพลและออกเดินทางจากท่าเรือแหลมบาลีฮาย พัทยา",
    },
    {
      time: "09:00 น.",
      activity: "เดินทางถึงเกาะล้าน พักผ่อนบนหาดตาแหวน หรือเล่นน้ำ",
    },
    {
      time: "11:00 น.",
      activity: "ดำน้ำตื้นชมปะการังที่หาดนวล หรือจุดดำน้ำใกล้เคียง",
    },
    {
      time: "13:00 น.",
      activity: "รับประทานอาหารกลางวัน ณ ร้านอาหารริมหาด (ไม่รวมในแพ็กเกจ)",
    },
    { time: "14:30 น.", activity: "อิสระพักผ่อน หรือทำกิจกรรมทางน้ำอื่นๆ" },
    { time: "16:00 น.", activity: "เตรียมตัวเดินทางกลับท่าเรือแหลมบาลีฮาย" },
    { time: "17:00 น.", activity: "เดินทางถึงพัทยาโดยสวัสดิภาพ" },
  ];

  const handleBookNow = () => {
    if (tour.schedules && tour.schedules.length > 0) {
      // 🛠️ Task 3.1: Calculate available seats if not present
      const schedulesWithSeats = tour.schedules.map((s: any) => ({
        ...s,
        availableSeats:
          s.availableSeats !== undefined
            ? s.availableSeats
            : s.maxSeats - (s.bookedSeats || 0),
      }));

      const availableSchedule =
        schedulesWithSeats.find((s: any) => s.availableSeats > 0) ||
        schedulesWithSeats[0];
      initBooking(availableSchedule.id, availableSchedule);
      router.push(`/tours/${tour.id}/book`);
    } else {
      alert("ขออภัย ขณะนี้ยังไม่มีรอบเดินทางที่ระบุในระบบ");
    }
  };

  const mainImage = getImageUrl(tour.images || tour.image);

  // Robust image gallery parsing
  const getParsedGallery = () => {
    if (!tour.images)
      return tour.image
        ? [getImageUrl(tour.image)]
        : Array(8).fill("https://placehold.co/800x600/e9c46a/ffffff?text=Tour");

    let imageList = [];
    if (typeof tour.images === "string") {
      try {
        const parsed = JSON.parse(tour.images);
        imageList = Array.isArray(parsed) ? parsed : [parsed];
      } catch (e) {
        imageList = [tour.images];
      }
    } else if (Array.isArray(tour.images)) {
      imageList = tour.images;
    } else {
      imageList = [tour.images];
    }

    return imageList.map((img: any) => getImageUrl(img));
  };

  const galleryImages = getParsedGallery();

  const tourName = tour.name || tour.title;

  // Helper function to safely parse array strings from database
  const parseArray = (data: any, defaultArray: string[]) => {
    if (!data) return defaultArray;
    if (Array.isArray(data)) return data;
    if (typeof data === "string") {
      try {
        const parsed = JSON.parse(data);
        return Array.isArray(parsed) ? parsed : [parsed];
      } catch (e) {
        // If it's just a regular string, not JSON, wrap it in array
        return [data];
      }
    }
    return defaultArray;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 pt-24 pb-12 animate-fade-in bg-white">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
        <span
          className="hover:text-emerald-600 cursor-pointer transition-colors"
          onClick={() => router.push("/")}
        >
          หน้าหลัก
        </span>
        <ChevronRight className="w-4 h-4" />
        <span
          className="hover:text-emerald-600 cursor-pointer transition-colors"
          onClick={() => router.push("/tours")}
        >
          ทัวร์ทั้งหมด
        </span>
        <ChevronRight className="w-4 h-4" />
        <span className="text-foreground font-medium truncate">{tourName}</span>
      </nav>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content (Left) */}
        <div className="lg:col-span-2 space-y-10">
          {/* Main Photo Area */}
          <div className="group relative aspect-video rounded-3xl overflow-hidden shadow-2xl">
            {mainImage ? (
              <Image
                src={mainImage}
                alt={tourName}
                fill
                priority
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full bg-slate-100 flex items-center justify-center">
                <p className="text-slate-400">ไม่มีรูปภาพแสดงผล</p>
              </div>
            )}

            <div className="absolute top-4 right-4 flex gap-2">
              <button className="p-2 bg-white/90 hover:bg-white rounded-full shadow-lg transition-colors text-rose-500">
                <Heart className="w-5 h-5" />
              </button>
              <button className="p-2 bg-white/90 hover:bg-white rounded-full shadow-lg transition-colors text-slate-700">
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {tour.category && (
                <span className="px-4 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-100 uppercase tracking-wider">
                  {tour.category}
                </span>
              )}
              {tour.type && (
                <span className="px-4 py-1.5 bg-blue-50 text-blue-700 text-xs font-bold rounded-full border border-blue-100 uppercase tracking-wider">
                  {tour.type}
                </span>
              )}
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                {tourName}
              </h1>

              {/* Rating Summary next to Title */}
              <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-slate-100 shadow-sm self-start">
                <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                <span className="text-xl font-black text-slate-900">
                  {(tour as any).averageRating?.toFixed(1) || "0.0"}
                </span>
                <span className="text-sm text-slate-400 font-bold">
                  ({(tour as any).reviewCount || 0} รีวิว)
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-slate-600">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg">
                <MapPin className="w-4 h-4 text-emerald-600" />
                <span className="font-medium">
                  {tour.province || tour.location}{" "}
                  {tour.region ? `(${tour.region})` : ""}
                </span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg">
                <Clock className="w-4 h-4 text-emerald-600" />
                <span className="font-medium">{tour.duration || "1 วัน"}</span>
              </div>
            </div>
          </div>

          <div className="h-px bg-slate-200" />

          {/* Tour Content Section */}
          <div className="space-y-12">
            {/* 1. Tour Description */}
            <section className="space-y-4 animate-fade-in-up-delay-1">
              <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <Info className="w-6 h-6 text-emerald-600" />
                รายละเอียดทัวร์
              </h2>
              <div className="prose prose-lg max-w-none text-slate-600 leading-relaxed font-medium">
                <p className="whitespace-pre-line">{tour.description}</p>
              </div>
            </section>

            <div className="h-px bg-slate-200" />

            {/* 2. Three Column Details (Included, Excluded, Highlights) */}
            <section className="grid md:grid-cols-3 gap-6 animate-fade-in-up-delay-2">
              {/* Highlights */}
              <div className="p-6 bg-blue-50/50 rounded-2xl border border-blue-100 space-y-4">
                <h3 className="text-lg font-bold text-blue-800 flex items-center gap-2">
                  <Tag className="w-5 h-5" />
                  จุดเด่นของทัวร์
                </h3>
                <ul className="space-y-3">
                  {parseArray(tour.highlights, [
                    "บรรยากาศสุดประทับใจ",
                    "บริการอาหารพื้นเมือง",
                    "จุดชมวิวพาโนรามา",
                  ]).map((item: string, idx: number) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-slate-700 text-sm"
                    >
                      <div className="mt-1 w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Included */}
              <div className="p-6 bg-emerald-50/50 rounded-2xl border border-emerald-100 space-y-4">
                <h3 className="text-lg font-bold text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" />
                  สิ่งที่รวมในแพ็กเกจ
                </h3>
                <ul className="space-y-3">
                  {parseArray(tour.included, [
                    "ค่าเรือไป-กลับ",
                    "ประกันภัยการเดินทาง",
                    "อุปกรณ์ดำน้ำ",
                  ]).map((item: string, idx: number) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-slate-700 text-sm"
                    >
                      <div className="mt-1 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Excluded */}
              <div className="p-6 bg-rose-50/50 rounded-2xl border border-rose-100 space-y-4">
                <h3 className="text-lg font-bold text-rose-800 flex items-center gap-2">
                  <XCircle className="w-5 h-5 text-rose-400" />
                  สิ่งที่ไม่รวมในแพ็กเกจ
                </h3>
                <ul className="space-y-3">
                  {parseArray(tour.excluded, [
                    "อาหารและเครื่องดื่ม",
                    "ค่าใช้จ่ายส่วนตัว",
                  ]).map((item: string, idx: number) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-slate-700 text-sm"
                    >
                      <div className="mt-1 w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>

          {/* Gallery */}
          <section className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900 border-t pt-8">
              แกลเลอรีรูปภาพ
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {galleryImages.map((src: string, idx: number) => (
                <div
                  key={idx}
                  className="aspect-square relative rounded-xl overflow-hidden group cursor-pointer shadow-md hover:shadow-xl transition-all"
                >
                  <Image
                    src={src}
                    alt={`Gallery ${idx + 1}`}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              ))}
            </div>
          </section>

          {/* Review Section */}
          <ReviewSection tourId={tour.id} />
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 space-y-6">
            <div className="glass-solid p-8 rounded-[2rem] border-0 ring-1 ring-slate-200">
              <div className="space-y-6">
                <div className="space-y-4 text-slate-600">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <Clock className="w-5 h-5 text-emerald-500" />
                      <span className="text-sm font-medium">ระยะเวลา</span>
                    </div>
                    <span className="text-sm text-slate-900 font-semibold">
                      {tour.duration || "1 วัน"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <MapPin className="w-5 h-5 text-emerald-500" />
                      <span className="text-sm font-medium">จุดหมาย</span>
                    </div>
                    <span className="text-sm text-slate-900 font-semibold truncate max-w-[120px]">
                      {tour.location}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <Utensils className="w-5 h-5 text-emerald-500" />
                      <span className="text-sm font-medium">มื้ออาหาร</span>
                    </div>
                    <span className="text-sm text-slate-900 font-semibold">
                      {tour.foodDetail || "ไม่รวมอาหาร"}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Calendar className="w-3 h-3" /> รอบเดินทางที่เปิด
                    </h4>
                    {availableMonths.length > 0 && (
                      <div className="flex items-center gap-1">
                        <Filter className="w-3 h-3 text-slate-400" />
                        <select
                          value={selectedMonth}
                          onChange={(e) => setSelectedMonth(e.target.value)}
                          className="text-[10px] font-bold text-slate-600 bg-slate-50 border border-slate-200 rounded-md px-2 py-1 outline-none focus:ring-1 focus:ring-emerald-500"
                        >
                          <option value="all">ทุุกเดือน</option>
                          {availableMonths.map((m) => (
                            <option key={m} value={m}>
                              {formatMonth(m)}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-200">
                    {filteredSchedules && filteredSchedules.length > 0 ? (
                      filteredSchedules.map((s: any, idx: number) => {
                        const availableSeats =
                          s.availableSeats !== undefined
                            ? s.availableSeats
                            : s.maxSeats - (s.bookedSeats || 0);
                        return (
                          <div
                            key={idx}
                            className="flex items-center justify-between text-xs p-2.5 bg-slate-50 rounded-lg hover:bg-emerald-50 transition-colors group cursor-pointer"
                            onClick={() => {
                              initBooking(s.id, { ...s, availableSeats });
                              router.push(`/tours/${tour.id}/book`);
                            }}
                          >
                            <span className="font-medium text-slate-700">
                              {new Date(s.startDate).toLocaleDateString(
                                "th-TH",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                },
                              )}
                            </span>
                            <span
                              className={`${availableSeats > 0 ? "text-emerald-600" : "text-rose-500"} font-bold bg-white px-2 py-0.5 rounded-full border border-emerald-100`}
                            >
                              {availableSeats > 0
                                ? `ว่าง ${availableSeats}`
                                : "เต็ม"}
                            </span>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-xs text-slate-400 italic">
                        ไม่มีรอบเดินทางที่ระบุในเดือนนี้
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-100 space-y-4">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                        รหัส: {tour.id.substring(0, 8).toUpperCase()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-extrabold text-blue-600 tracking-tight">
                        {tour.price.toLocaleString()}{" "}
                        <span className="text-sm font-medium text-slate-400 ml-1">
                          บาท / ท่าน
                        </span>
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleBookNow}
                    className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-black rounded-2xl shadow-[0_8px_30px_rgb(16,185,129,0.3)] transition-all transform active:scale-[0.98] flex items-center justify-center gap-3"
                  >
                    จองทัวร์นี้เลย
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  <div className="text-center">
                    <p className="text-[12px] font-medium text-slate-400">
                      สอบถามเพิ่มเติม
                    </p>
                    <p className="text-sm font-bold text-slate-700 hover:text-emerald-600 cursor-pointer transition-colors">
                      061-XXX-XXXX
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-900 rounded-3xl text-white space-y-3 overflow-hidden relative">
              <div className="relative z-10">
                <h4 className="font-bold flex items-center gap-2">
                  <Info className="w-4 h-4 text-emerald-400" />
                  การันตีความพึงพอใจ
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  เราคัดเลือกทัวร์คุณภาพดีที่สุด
                  เพื่อให้คุณได้รับประสบการณ์ที่ยอดเยี่ยมที่สุดในทุกการเดินทาง
                </p>
              </div>
              <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
