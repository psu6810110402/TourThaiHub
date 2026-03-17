//import HeroSection from "./HeroSection";
//import QuickSearch from "./QuickSearch";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Star,
  MapPin,
  Heart,
  ChevronLeft,
  ChevronRight,
  Search,
  Clock,
} from "lucide-react";

import { useTours, Tour } from "@/hooks/useTours";

const TOUR_CARDS = [
  {
    id: 1,
    title: "ภูเก็ต",
    location: "ภูเก็ต, ประเทศไทย",
    time: "3 วัน 2 คืน",
    rating: 4.8,
    reviews: "1.2k",
    price: 3500,
    img: "https://images.unsplash.com/photo-1589394815804-964ce0ff9657?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: 2,
    title: "กระบี่",
    location: "กระบี่, ประเทศไทย",
    time: "2 วัน 1 คืน",
    rating: 4.9,
    reviews: "850",
    price: 2800,
    img: "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: 3,
    title: "พังงา",
    location: "พังงา, ประเทศไทย",
    time: "1 วันเต็ม",
    rating: 4.7,
    reviews: "200",
    price: 1500,
    img: "https://images.unsplash.com/photo-1518391846015-55a9cc003b25?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: 4,
    title: "เกาะพีพี",
    location: "กระบี่, ประเทศไทย",
    time: "4 วัน 3 คืน",
    rating: 5.0,
    reviews: "3k",
    price: 5200,
    img: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?q=80&w=800&auto=format&fit=crop",
  },
];

const GALLERY_IMAGES = [
  "https://images.unsplash.com/photo-1506929197314-ec2982ec838a?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1433086966358-54859d0ed716?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1504280741562-6022832ce71d?q=80&w=600&auto=format&fit=crop",
];

export default function HomePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const { tours, loading, error } = useTours();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery) {
      router.push(`/tours?search=${encodeURIComponent(searchQuery)}`);
    } else {
      router.push("/tours");
    }
  };

  return (
    <div className="flex flex-col w-full min-h-screen bg-white font-sans">
      {/* ════════════════════════════════════════════
          Section 1 — HERO
          ════════════════════════════════════════════ */}
      <section className="relative w-full h-[65vh] min-h-[500px] flex items-center justify-center">
        <Image
          src="https://images.unsplash.com/photo-1506929197314-ec2982ec838a?q=80&w=2000&auto=format&fit=crop"
          alt="Beautiful Beach Hero"
          fill
          className="object-cover object-top"
          priority
        />
        {/* Soft gradient fading to white at the bottom */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-white/90" />
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#f8fafc] to-transparent" />

        {/* Search Bar Floating Container */}
        <div className="absolute -bottom-8 w-full max-w-4xl px-4 z-20">
          <form
            onSubmit={handleSearch}
            className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.08)] p-3 flex flex-col md:flex-row gap-3 items-center mx-auto border border-gray-100"
          >
            <div className="flex-1 w-full flex items-center px-4 py-3.5 focus-within:bg-gray-50/50 rounded-xl transition-all">
              <MapPin className="text-[#00A99D] w-5 h-5 mr-3 shrink-0" />
              <input
                type="text"
                placeholder="สถานที่, หรือชื่อทัวร์..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none outline-none w-full text-gray-700 placeholder:text-gray-400 font-medium"
              />
            </div>
            <button
              type="submit"
              className="w-full md:w-auto px-10 py-3.5 bg-[#00A99D] hover:bg-teal-500 text-white font-bold rounded-xl transition-colors shadow-lg shadow-teal-500/30 whitespace-nowrap h-full"
            >
              ค้นหา
            </button>
          </form>
        </div>
      </section>

      <div className="bg-[#f8fafc]">
        {/* ════════════════════════════════════════════
            Section 2 — TOP DESTINATIONS
            ════════════════════════════════════════════ */}
        <section className="pt-32 pb-16 px-4 max-w-7xl mx-auto w-full">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
              ค้นหาสถานที่ยอดฮิต
            </h2>
            <p className="text-gray-500 text-sm md:text-base font-medium">
              ยอดฮิตในช่วงเวลานี้ เตรียมตัวออกเดินทางไปกับเรา
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap justify-center gap-3 mb-10">
            {[
              "ทั้งหมด",
              "ภูเก็ต",
              "เชียงใหม่",
              "กระบี่",
              "พังงา",
              "กรุงเทพมหานคร",
              "อยุธยา",
            ].map((tag, i) => (
              <button
                key={i}
                className={`px-6 py-2 rounded-full border text-sm font-semibold transition-colors
                ${i === 1 ? "bg-[#00A99D] text-white border-[#00A99D] shadow-md shadow-teal-500/20" : "bg-white text-gray-600 border-teal-500/30 hover:bg-teal-50 hover:border-teal-400"}`}
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Featured Destination Banner */}
          <div className="bg-white rounded-[2rem] overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 flex flex-col mb-12">
            <div className="relative w-full h-[250px] md:h-[350px]">
              <Image
                src="https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?q=80&w=1200&auto=format&fit=crop"
                alt="phang nga banner"
                fill
                className="object-cover"
              />
            </div>
            <div className="p-8 md:px-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white">
              <div className="max-w-3xl">
                <h3 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                  ภูเก็ต
                </h3>
                <p className="text-gray-500 text-sm max-w-2xl leading-relaxed">
                  จังหวัดท่องเที่ยวทางทะเลที่ได้รับความนิยมระดับโลก มีหาดทรายขาว
                  น้ำทะเลใสราวคริสตัล พร้อมสิ่งอำนวยความสะดวกครบครัน
                  สัมผัสวิถีชีวิตคนท้องถิ่นและอาหารรสเลิศ
                  สวรรค์ของการพักผ่อนที่แท้จริง
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  href="/tours?search=phuket"
                  className="flex items-center gap-2 px-6 py-2.5 rounded-full border border-[#00A99D] text-[#00A99D] hover:bg-teal-50 font-bold text-sm transition-colors"
                >
                  <MapPin className="w-4 h-4" /> แผนที่
                </Link>
                <Link
                  href="/tours?search=phuket"
                  className="flex items-center gap-2 px-6 py-2.5 rounded-full border border-[#00A99D] text-[#00A99D] hover:bg-teal-50 font-bold text-sm transition-colors"
                >
                  ดูเพิ่มเติม
                </Link>
              </div>
            </div>
          </div>

          {/* 4 Cards Grid Component (Data Fetching with React Query) */}
          {loading ? (
            <div className="flex overflow-x-auto snap-x snap-mandatory sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="min-w-[85vw] sm:min-w-0 snap-center shrink-0 bg-white rounded-[1.5rem] p-3.5 border border-gray-100 shadow-sm flex flex-col h-72 animate-pulse">
                  <div className="h-44 bg-gray-200 rounded-2xl mb-4 w-full"></div>
                  <div className="h-4 bg-gray-200 w-3/4 mb-3 rounded"></div>
                  <div className="h-3 bg-gray-200 w-1/2 mb-4 rounded"></div>
                  <div className="mt-auto pt-3 border-t border-gray-100 flex justify-between">
                    <div className="h-3 bg-gray-200 w-1/4 rounded"></div>
                    <div className="h-4 bg-gray-200 w-1/3 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-10 bg-red-50 text-red-500 rounded-2xl border border-red-100">
              ไม่สามารถโหลดข้อมูลทัวร์ได้: {error}
            </div>
          ) : tours.length === 0 ? (
            <div className="text-center py-10 text-gray-500 border border-gray-100 rounded-2xl bg-white">
              ยังไม่มีแพ็กเกจทัวร์เปิดให้บริการในขณะนี้
            </div>
          ) : (
            <div className="flex overflow-x-auto snap-x snap-mandatory sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide">
              {tours.slice(0, 4).map((tour: Tour) => {
                const mainImage = tour.img || tour.images?.[0] || "https://placehold.co/600x400?text=No+Image";
                const schedules = (tour as any).schedules || [];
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

                const rating = (tour as any).averageRating || 0;
                const reviewCount = (tour as any).reviewCount || 0;

                return (
                  <Link
                    href={`/tours/${tour.id}`}
                    key={`dest-${tour.id}`}
                    className="min-w-[85vw] sm:min-w-0 snap-center shrink-0 bg-white rounded-[1.5rem] p-3.5 border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 group cursor-pointer flex flex-col h-full"
                  >
                    <div className="relative h-44 rounded-2xl overflow-hidden mb-4">
                      <Image
                        src={mainImage}
                        alt={tour.title || tour.name || "Tour"}
                        fill
                        className="object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur p-2 rounded-full text-gray-400 hover:text-red-500 transition-colors z-10 shadow-sm">
                        <Heart className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="px-1.5 flex flex-col flex-1">
                      <h3 className="font-bold text-lg text-gray-900 mb-1 line-clamp-1">
                        {tour.title || tour.name}
                      </h3>

                      {/* Star + Review Count */}
                      <div className="flex items-center gap-1.5 text-xs mb-2">
                        <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400 shrink-0" />
                        <span className="font-black text-gray-900">
                          {rating.toFixed(1)}
                        </span>
                        <span className="text-gray-400 font-bold">({reviewCount} รีวิว)</span>
                      </div>

                      <div className="flex items-center gap-1.5 text-gray-500 text-xs mb-3">
                        <MapPin className="w-3.5 h-3.5 shrink-0 text-gray-400" />
                        <span className="truncate">{tour.location || "ประเทศไทย"}</span>
                      </div>

                      <div className="flex items-center text-gray-600 text-xs mb-4 mt-auto">
                        <Clock className="w-3.5 h-3.5 text-[#00A99D] mr-1.5 shrink-0" />
                        <span>{tour.time || tour.duration || "1 วัน"}</span>
                      </div>

                      {/* Seat Badge - above price */}
                      {hasSchedules && (
                        <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-bold w-fit mb-2 ${seatColor.bg} ${seatColor.border} ${seatColor.text}`}>
                          <span>{seatColor.label}</span>
                          {totalAvailable > 0 && seatPct <= 20 && (
                            <span className="relative flex h-1.5 w-1.5">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-rose-500"></span>
                            </span>
                          )}
                        </div>
                      )}

                      <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                        <div className="text-gray-400 text-[11px] font-medium">
                          ราคาเริ่มต้น
                        </div>
                        <div className="text-[#00A99D] font-bold text-lg">
                          {(tour.price || 0).toLocaleString()} ฿
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* ════════════════════════════════════════════
          Section 3 — HIGHLIGHT (SPLIT BG)
          ════════════════════════════════════════════ */}
      <section
        className="relative py-20 overflow-hidden text-white flex items-center"
        style={{ minHeight: "600px" }}
      >
        {/* Split Background Layers */}
        <div className="absolute inset-0 z-0 flex">
          {/* Left dark side */}
          <div className="w-full md:w-5/12 bg-[#5d4061] relative">
            <div className="absolute right-0 top-0 bottom-0 w-64 bg-gradient-to-r from-transparent to-[#2cb6af]/90 translate-x-1/2 blur-3xl mix-blend-screen opacity-60"></div>
          </div>
          {/* Right green side */}
          <div className="w-full md:w-7/12 bg-gradient-to-r from-[#219593] to-[#2cb6af]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 w-full flex flex-col md:flex-row items-center gap-10 md:gap-20">
          {/* Left Abstract Blob Image */}
          <div className="w-full md:w-5/12 flex justify-center md:justify-end relative pb-10 md:pb-0">
            {/* Decorative blob behind */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[110%] h-[110%] bg-[#fdbd67] rounded-[40%_60%_70%_30%/40%_50%_60%_50%] opacity-80 blur-lg animate-pulse"></div>

            {/* Custom shaped mask using border-radius */}
            <div className="relative w-72 h-72 md:w-[380px] md:h-[380px] bg-white rounded-[40%_60%_70%_30%/40%_50%_60%_50%] overflow-hidden shadow-2xl p-2 border-4 border-white/20">
              <div className="w-full h-full rounded-[38%_62%_68%_32%/38%_52%_58%_48%] overflow-hidden relative">
                <Image
                  src="https://images.unsplash.com/photo-1589394815804-964ce0ff9657?q=80&w=1000&auto=format&fit=crop"
                  fill
                  className="object-cover"
                  alt="phuket highlight"
                />
              </div>
            </div>
          </div>

          {/* Right Content */}
          <div className="w-full md:w-7/12 space-y-5 md:pl-6 text-center md:text-left">
            <span className="inline-block px-4 py-1.5 bg-[#00A99D] rounded-full text-[11px] font-bold text-white tracking-widest shadow-md">
              แนะนำ
            </span>
            <h2 className="text-5xl md:text-6xl font-bold drop-shadow-md text-white">
              ภูเก็ต
            </h2>

            {/* Rating */}
            <div className="flex items-center justify-center md:justify-start text-yellow-400 gap-1.5 mt-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
              <span className="text-white ml-1 text-sm font-medium">
                4.8 (2.5k Reviews)
              </span>
            </div>

            <p className="text-white/90 text-sm md:text-base leading-relaxed max-w-lg mx-auto md:mx-0 font-light mt-4">
              ไข่มุกอันดามัน สวรรค์เมืองใต้ หาดทรายสีทองและน้ำทะเลสีฟ้าใส
              สัมผัสความงามของเกาะพีพี อ่าวพังงา
              และวัฒนธรรมเมืองเก่าชิโนโปรตุกีส เสน่ห์ที่รอให้คุณมาค้นหา
              พร้อมความประทับใจที่คุณไม่รู้ลืม
            </p>

            <div className="flex items-center justify-center md:justify-start gap-4 pt-6">
              <Link
                href="/tours"
                className="px-8 py-3.5 bg-[#00A99D] hover:bg-teal-400 text-white font-bold rounded-full shadow-lg shadow-teal-900/40 transition-transform hover:-translate-y-1 text-sm"
              >
                จองตั๋วเลย
              </Link>
              <button className="p-3 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-md transition-colors border border-white/20">
                <Heart className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          Section 4 — ADDITIONAL TRIPS
          ════════════════════════════════════════════ */}
      <section className="py-20 px-4 max-w-7xl mx-auto w-full">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-10 gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
              ทริปเพิ่มเติม
            </h2>
            <p className="text-gray-500 text-sm font-medium">
              ค้นหาทัวร์น่าสนใจ จัดราคาโดนใจสำหรับคุณ
            </p>
          </div>
          <div className="flex gap-3">
            <button className="p-2.5 rounded-full border-2 border-gray-200 text-gray-400 hover:text-[#00A99D] hover:border-[#00A99D] transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button className="p-2.5 rounded-full bg-[#00A99D] text-white hover:bg-teal-500 shadow-md shadow-teal-500/20 transition-colors">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 4 Cards Grid Component - Real API Data */}
        <div className="flex overflow-x-auto snap-x snap-mandatory sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide">
          {tours.slice(4, 8).map((tour: Tour) => {
            const mainImage = tour.img || (tour.images as string[])?.[0] || "https://placehold.co/600x400?text=No+Image";
            const schedules = (tour as any).schedules || [];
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

            const rating = (tour as any).averageRating || 0;
            const reviewCount = (tour as any).reviewCount || 0;

            return (
              <Link
                href={`/tours/${tour.id}`}
                key={`more-${tour.id}`}
                className="min-w-[85vw] sm:min-w-0 snap-center shrink-0 bg-white rounded-[1.5rem] p-3.5 border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 group cursor-pointer flex flex-col h-full"
              >
                <div className="relative h-44 rounded-2xl overflow-hidden mb-4">
                  <Image
                    src={mainImage}
                    alt={tour.title || tour.name || "Tour"}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur p-2 rounded-full text-gray-400 hover:text-red-500 transition-colors z-10 shadow-sm">
                    <Heart className="w-4 h-4" />
                  </div>
                </div>
                <div className="px-1.5 flex flex-col flex-1">
                  <h3 className="font-bold text-lg text-gray-900 mb-1 line-clamp-1">
                    {tour.title || tour.name}
                  </h3>

                  {/* Star + Review Count */}
                  <div className="flex items-center gap-1.5 text-xs mb-2">
                    <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400 shrink-0" />
                    <span className="font-black text-gray-900">
                      {rating.toFixed(1)}
                    </span>
                    <span className="text-gray-400 font-bold">({reviewCount} รีวิว)</span>
                  </div>

                  <div className="flex items-center gap-1.5 text-gray-500 text-xs mb-3">
                    <MapPin className="w-3.5 h-3.5 shrink-0 text-gray-400" />
                    <span className="truncate">{tour.location || "ประเทศไทย"}</span>
                  </div>

                  <div className="flex items-center text-gray-600 text-xs mb-4 mt-auto">
                    <Clock className="w-3.5 h-3.5 text-[#00A99D] mr-1.5 shrink-0" />
                    <span>{tour.time || tour.duration || "1 วัน"}</span>
                  </div>

                  {/* Seat Badge - above price, only shows when there are schedules */}
                  {hasSchedules && (
                    <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-bold w-fit mb-2 ${seatColor.bg} ${seatColor.border} ${seatColor.text}`}>
                      <span>{seatColor.label}</span>
                      {totalAvailable > 0 && seatPct <= 20 && (
                        <span className="relative flex h-1.5 w-1.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-rose-500"></span>
                        </span>
                      )}
                    </div>
                  )}

                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                    <div className="text-gray-400 text-[11px] font-medium">
                      ราคาเริ่มต้น
                    </div>
                    <div className="text-[#00A99D] font-bold text-lg">
                      {(tour.price || 0).toLocaleString()} ฿
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ════════════════════════════════════════════
          Section 5 — GALLERY
          ════════════════════════════════════════════ */}
      <section className="py-16 px-4 max-w-7xl mx-auto w-full mb-10">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-10 gap-5">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
              รูปภาพจากแกลลอรี่
            </h2>
            <p className="text-gray-500 text-sm font-medium">
              ผลงานภาพถ่ายความประทับใจที่คุณไม่ควรพลาด
            </p>
          </div>
          <button className="px-6 py-2.5 bg-gray-200 text-gray-700 font-bold hover:bg-gray-300 rounded-xl transition-colors shrink-0 text-sm">
            ดูทั้งหมด
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5">
          {GALLERY_IMAGES.map((imgUrl, i) => (
            <div
              key={`gallery-${i}`}
              className="relative aspect-square rounded-2xl overflow-hidden group cursor-pointer bg-gray-100 shadow-sm border border-gray-100"
            >
              <Image
                src={imgUrl}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                alt={`Gallery Image ${i + 1}`}
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
                <Search className="text-white w-8 h-8 opacity-0 group-hover:opacity-100 transform scale-50 group-hover:scale-100 transition-all duration-300 drop-shadow-lg" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
