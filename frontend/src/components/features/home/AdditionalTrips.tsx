// src/components/home/AdditionalTrips.tsx
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Star, MapPin, Heart, ChevronLeft, ChevronRight, Clock } from "lucide-react";

const TOUR_CARDS = [
    { id: 1, title: "ภูเก็ต", location: "ภูเก็ต, ประเทศไทย", time: "3 วัน 2 คืน", rating: 4.8, reviews: "1.2k", price: 3500, img: "/Phuket.png" },
    { id: 2, title: "กระบี่", location: "กระบี่, ประเทศไทย", time: "2 วัน 1 คืน", rating: 4.9, reviews: "850", price: 2800, img: "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?q=80&w=800&auto=format&fit=crop" },
    { id: 3, title: "พังงา", location: "พังงา, ประเทศไทย", time: "1 วันเต็ม", rating: 4.7, reviews: "200", price: 1500, img: "https://images.unsplash.com/photo-1518391846015-55a9cc003b25?q=80&w=800&auto=format&fit=crop" },
    { id: 4, title: "เกาะพีพี", location: "กระบี่, ประเทศไทย", time: "4 วัน 3 คืน", rating: 5.0, reviews: "3k", price: 5200, img: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?q=80&w=800&auto=format&fit=crop" },
];

export default function AdditionalTrips() {
    return (
        <section className="py-20 px-4 max-w-7xl mx-auto w-full">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-10 gap-4">
                <div>
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">ทริปเพิ่มเติม</h2>
                    <p className="text-gray-500 text-sm font-medium">ค้นหาทัวร์น่าสนใจ จัดราคาโดนใจสำหรับคุณ</p>
                </div>
                <div className="flex gap-3">
                    <button className="p-2.5 rounded-full border-2 border-gray-200 text-gray-400 hover:text-[#00A99D] hover:border-[#00A99D] transition-colors"><ChevronLeft className="w-5 h-5" /></button>
                    <button className="p-2.5 rounded-full bg-[#00A99D] text-white hover:bg-teal-500 shadow-md shadow-teal-500/20 transition-colors"><ChevronRight className="w-5 h-5" /></button>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {TOUR_CARDS.map((tour) => (
                    <Link href="/tours" key={`more-${tour.id}`} className="bg-white rounded-[1.5rem] p-3.5 border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 group cursor-pointer flex flex-col h-full">
                        <div className="relative h-44 rounded-2xl overflow-hidden mb-4">
                            <Image src={tour.img} alt={tour.title} fill className="object-cover group-hover:scale-110 transition-transform duration-500" />
                            <div className="absolute top-3 right-3 bg-white/90 backdrop-blur p-2 rounded-full text-gray-400 hover:text-red-500 transition-colors z-10 shadow-sm"><Heart className="w-4 h-4" /></div>
                        </div>
                        <div className="px-1.5 flex flex-col flex-1">
                            <h3 className="font-bold text-lg text-gray-900 mb-1">{tour.title}</h3>
                            <div className="flex items-center gap-1.5 text-gray-500 text-xs mb-3"><MapPin className="w-3.5 h-3.5 shrink-0 text-gray-400" /><span className="truncate">{tour.location}</span></div>
                            <div className="flex items-center flex-wrap gap-y-2 justify-between text-xs mb-4 mt-auto">
                                <div className="flex items-center text-gray-600"><Clock className="w-3.5 h-3.5 text-[#00A99D] mr-1.5 shrink-0" /><span>{tour.time}</span></div>
                                <div className="flex items-center"><Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400 mr-1 shrink-0" /><span className="font-bold text-gray-700">{tour.rating}</span><span className="text-gray-400 ml-1">({tour.reviews})</span></div>
                            </div>
                            <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                                <div className="text-gray-400 text-[11px] font-medium">ราคาเริ่มต้น</div>
                                <div className="text-[#00A99D] font-bold text-lg">{tour.price.toLocaleString()} ฿</div>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );
}