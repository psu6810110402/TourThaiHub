"use client";
import { useState, useMemo } from "react";
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  isSameMonth, 
  isSameDay, 
  addDays, 
  eachDayOfInterval,
  parseISO
} from "date-fns";
import { th } from "date-fns/locale";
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
  Star,
  Filter, // added
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useBookingStore, ScheduleDetails } from "@/stores/useBookingStore";
import TourHero from "./TourHero";
import { getImageUrl } from "@/lib/utils";
import ReviewSection from "./ReviewSection";
import { useWishlist } from "@/hooks/useWishlist";
import { useUser } from "@/hooks/useUser";
import { THAI_PROVINCES } from "@/lib/thai-provinces";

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
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const { user } = useUser();
  const { isInWishlist, addToWishlist, removeFromWishlist, isMutating } = useWishlist();
  const isWishlisted = isInWishlist(tour.id);

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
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

  // Parse all schedule dates once
  const scheduleMap = useMemo(() => {
    const map: Record<string, any[]> = {};
    if (!tour.schedules) return map;
    
    tour.schedules.forEach((s: any) => {
      const dateKey = format(parseISO(s.startDate), 'yyyy-MM-dd');
      if (!map[dateKey]) map[dateKey] = [];
      map[dateKey].push({
        ...s,
        availableSeats: s.availableSeats !== undefined ? s.availableSeats : s.maxSeats - (s.bookedSeats || 0)
      });
    });
    return map;
  }, [tour.schedules]);

  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth));
    const end = endOfWeek(endOfMonth(currentMonth));
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const selectedSchedules = useMemo(() => {
    if (!selectedDate) return [];
    return scheduleMap[format(selectedDate, 'yyyy-MM-dd')] || [];
  }, [selectedDate, scheduleMap]);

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
              <button 
                onClick={handleWishlistClick}
                disabled={isMutating}
                className={`p-3.5 rounded-full shadow-lg transition-all duration-300 backdrop-blur-md ${
                  isWishlisted 
                    ? "bg-rose-500 text-white" 
                    : "bg-white/90 hover:bg-white text-rose-500"
                } ${isMutating ? "opacity-70 cursor-not-allowed animate-heartbeat" : "active:scale-95 hover:scale-110"}`}
                aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart className={`w-[22px] h-[22px] ${isWishlisted ? "fill-white" : "fill-transparent"}`} />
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
                  {THAI_PROVINCES.find(p => p.value === tour.province)?.name || tour.province || tour.location}{" "}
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
          <div className="sticky top-24 space-y-4">
            <div className="glass-solid p-6 rounded-[2rem] border-0 ring-1 ring-slate-200">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2 text-slate-600">
                  <div className="flex flex-col gap-1 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-[10px] uppercase font-bold text-slate-400">ระยะเวลา</span>
                    </div>
                    <span className="text-xs text-slate-900 font-bold truncate">
                      {tour.duration || "1 วัน"}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-2">
                      <Utensils className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-[10px] uppercase font-bold text-slate-400">มื้ออาหาร</span>
                    </div>
                    <span className="text-xs text-slate-900 font-bold truncate">
                      {tour.foodDetail || "ไม่รวมอาหาร"}
                    </span>
                  </div>
                  <div className="col-span-2 flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-xs font-bold text-slate-500">จุดหมาย:</span>
                      <span className="text-xs text-slate-900 font-bold truncate max-w-[150px]">
                        {tour.location}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-emerald-500" />
                      เลือกวันที่ออกเดินทาง
                    </h4>
                  </div>
                  
                  {/* Premium Calendar Picker */}
                  <div className="bg-slate-50 border border-slate-100 rounded-3xl p-4">
                    <div className="flex items-center justify-between mb-4">
                      <button 
                        onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                        className="p-2 hover:bg-white rounded-xl transition-all border border-transparent hover:border-slate-200"
                      >
                        <ChevronRight className="w-4 h-4 rotate-180" />
                      </button>
                      <h5 className="text-sm font-black text-slate-800">
                        {format(currentMonth, 'MMMM yyyy', { locale: th })}
                      </h5>
                      <button 
                        onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                        className="p-2 hover:bg-white rounded-xl transition-all border border-transparent hover:border-slate-200"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-7 gap-1 mb-2">
                      {['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map(d => (
                        <div key={d} className="text-[10px] font-black text-slate-400 text-center uppercase tracking-tighter">
                          {d}
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-7 gap-1">
                      {calendarDays.map((date, idx) => {
                        const dateKey = format(date, 'yyyy-MM-dd');
                        const hasTrip = !!scheduleMap[dateKey];
                        const isSelected = selectedDate && isSameDay(date, selectedDate);
                        const isCurrentMonth = isSameMonth(date, currentMonth);
                        const isPast = date < new Date(new Date().setHours(0,0,0,0));

                        return (
                          <button
                            key={idx}
                            disabled={!hasTrip || isPast}
                            onClick={() => setSelectedDate(date)}
                            className={`
                              aspect-square flex flex-col items-center justify-center rounded-xl text-xs font-bold transition-all relative
                              ${!isCurrentMonth ? 'opacity-20 pointer-events-none' : ''}
                              ${isSelected ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 
                                hasTrip && !isPast ? 'bg-white text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 border border-slate-100' : 
                                'text-slate-300 pointer-events-none'}
                            `}
                          >
                            {format(date, 'd')}
                            {hasTrip && !isSelected && !isPast && (
                              <span className="absolute bottom-1.5 w-1 h-1 bg-emerald-500 rounded-full" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Selected Date Sessions */}
                  <div className="space-y-3">
                    {selectedDate ? (
                      <div className="animate-fade-in">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                          รอบที่เปิดในวันที่ {format(selectedDate, 'd MMMM yyyy', { locale: th })}
                        </p>
                        <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1 custom-scrollbar">
                          {selectedSchedules.map((s) => (
                            <div
                              key={s.id}
                              onClick={() => {
                                initBooking(s.id, s);
                                router.push(`/tours/${tour.id}/book`);
                              }}
                              className="group p-3 bg-white border border-slate-100 rounded-xl hover:border-emerald-500 hover:shadow-lg transition-all cursor-pointer flex items-center justify-between"
                            >
                              <div className="flex flex-col gap-0.5">
                                <span className="text-xs font-black text-slate-900">
                                  {s.timeSlotName || 'รอบเดินทางปกติ'}
                                </span>
                                <div className="flex items-center gap-1.5 text-[9px] text-slate-400 font-bold">
                                  <Clock className="w-2.5 h-2.5" />
                                  {s.startTime || tour.startTime || '08:00'} - {s.endTime || tour.endTime || '17:00'}
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-xs font-black text-emerald-600">
                                  ฿{(Number(s.price) || Number(tour.price)).toLocaleString()}
                                </p>
                                <p className={`text-[9px] font-bold ${s.availableSeats > 0 ? 'text-slate-400' : 'text-rose-500'}`}>
                                  {s.availableSeats > 0 ? `ว่าง ${s.availableSeats}` : 'เต็ม'}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="py-8 bg-slate-50 rounded-3xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-center px-4">
                        <Calendar className="w-8 h-8 text-slate-300 mb-2" />
                        <p className="text-[11px] font-bold text-slate-400">
                          กรุณาเลือกวันที่ต้องการเดินทาง<br/>จากปฏิทินด้านบน
                        </p>
                      </div>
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
                    className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-black rounded-2xl shadow-[0_10px_40px_rgb(16,185,129,0.3)] transition-all transform active:scale-[0.98] flex items-center justify-center gap-3"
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
