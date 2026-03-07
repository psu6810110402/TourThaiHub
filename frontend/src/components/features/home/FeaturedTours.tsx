"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Star, MapPin, Heart, Clock, ArrowRight } from "lucide-react";

// ข้อมูลจำลองตามแผนงาน 6-8 TourCard 
const MOCK_TOURS = [
    { id: 1, title: "ภูเก็ต พรีเมียม เอ็กซ์คลูซีฟ", location: "ภูเก็ต, ประเทศไทย", time: "3 วัน 2 คืน", rating: 4.8, reviews: "2.5k", price: 3500, img: "/Phuket.png" },
    { id: 2, title: "กระบี่ วันเดย์ทริป", location: "กระบี่, ประเทศไทย", time: "1 วัน", rating: 4.9, reviews: "850", price: 1200, img: "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?q=80&w=800" },
    { id: 3, title: "ล่องเรืออ่าวพังงา", location: "พังงา, ประเทศไทย", time: "1 วัน", rating: 4.7, reviews: "420", price: 1500, img: "https://images.unsplash.com/photo-1518391846015-55a9cc003b25?q=80&w=800" },
    { id: 4, title: "เกาะพีพี พักหรู 5 ดาว", location: "กระบี่, ประเทศไทย", time: "2 วัน 1 คืน", rating: 5.0, reviews: "1.1k", price: 4500, img: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?q=80&w=800" },
    { id: 5, title: "ดอยอินทนนท์", location: "เชียงใหม่, ประเทศไทย", time: "1 วัน", rating: 4.6, reviews: "300", price: 900, img: "https://images.unsplash.com/photo-1528127269322-539801943592?q=80&w=800" },
];

export default function TourSection() {
    const [tours] = useState(MOCK_TOURS);
    const mainTour = tours[0];

    return (
        <section className="py-12 px-6 max-w-7xl mx-auto w-full bg-white">
            {/* ส่วนหัวข้อที่ดูสะอาดตา */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
                <div>
                    <span className="text-[#00A99D] font-black text-xs uppercase tracking-[0.3em] mb-3 block">Top Destinations</span>
                    <h2 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tighter">ทัวร์แนะนำยอดฮิต</h2>
                </div>
                <p className="text-gray-400 text-sm max-w-[280px] font-medium leading-relaxed">
                    คัดสรรประสบการณ์การเดินทางที่มียอดจองสูงสุดเพื่อคุณโดยเฉพาะ
                </p>
            </div>

            <div className="flex flex-col lg:flex-row gap-10 items-stretch">

                {/* ฝั่งซ้าย: Premium Featured Card (รูปทรงโค้งมนพิเศษ) */}
                <div className="w-full lg:w-1/2 relative group rounded-[3rem] overflow-hidden shadow-2xl min-h-[550px] transition-all duration-700 hover:shadow-[#00A99D]/10">
                    <Image
                        src={mainTour.img}
                        alt={mainTour.title}
                        fill
                        className="object-cover transition-transform duration-1000 group-hover:scale-105"
                        priority
                    />
                    {/* Gradient Overlay แบบพรีเมียม */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

                    <div className="absolute top-8 left-8">
                        <div className="bg-white/20 backdrop-blur-md border border-white/30 px-4 py-1.5 rounded-full">
                            <span className="text-white text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                                <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" /> Premium Choice
                            </span>
                        </div>
                    </div>

                    <div className="absolute bottom-0 p-10 w-full">
                        <h3 className="text-5xl font-black text-white mb-4 tracking-tighter leading-none">
                            {mainTour.title}
                        </h3>
                        <div className="flex items-center gap-6 mb-8 text-white/80">
                            <div className="flex items-center gap-1.5 text-sm font-bold">
                                <MapPin className="w-4 h-4 text-[#00A99D]" /> {mainTour.location}
                            </div>
                            <div className="flex items-center gap-1.5 text-sm font-bold">
                                <Clock className="w-4 h-4 text-[#00A99D]" /> {mainTour.time}
                            </div>
                        </div>
                        <div className="flex items-center justify-between items-end">
                            <div>
                                <p className="text-white/50 text-[10px] font-bold uppercase tracking-widest mb-1">เริ่มต้นเพียง</p>
                                <p className="text-4xl font-black text-white">{mainTour.price.toLocaleString()} ฿</p>
                            </div>
                            <Link href={`/tours/${mainTour.id}`} className="bg-[#00A99D] hover:bg-white hover:text-[#00A99D] text-white px-8 py-4 rounded-2xl font-black text-sm transition-all flex items-center gap-2 group/btn shadow-lg">
                                จองตอนนี้ <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                            </Link>
                        </div>
                    </div>
                </div>

                {/* ฝั่งขวา: Elegant Grid Cards (เน้นความสะอาดและแพง) */}
                <div className="w-full lg:w-1/2 grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {tours.slice(1, 5).map((tour) => (
                        <Link href={`/tours/${tour.id}`} key={tour.id} className="group bg-white rounded-[2.5rem] p-4 border border-gray-100 shadow-sm hover:shadow-xl hover:border-[#00A99D]/20 transition-all duration-500 flex flex-col h-full">
                            <div className="relative h-44 rounded-[2rem] overflow-hidden mb-5">
                                <Image src={tour.img} alt={tour.title} fill className="object-cover transition-transform duration-700 group-hover:scale-110" />
                                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md p-2.5 rounded-full text-gray-400 hover:text-red-500 transition-colors shadow-sm">
                                    <Heart className="w-3.5 h-3.5" />
                                </div>
                                <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-full">
                                    <span className="text-white text-[10px] font-black">{tour.price.toLocaleString()} ฿</span>
                                </div>
                            </div>

                            <div className="px-2 flex flex-col flex-1">
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-bold text-gray-900 leading-tight group-hover:text-[#00A99D] transition-colors">{tour.title}</h4>
                                    <div className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-lg">
                                        <Star className="w-2.5 h-2.5 fill-yellow-400 text-yellow-400" />
                                        <span className="text-[10px] font-black text-gray-700">{tour.rating}</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-1.5 text-gray-400 text-[10px] font-bold uppercase tracking-tight mt-auto pt-4 border-t border-gray-50">
                                    <MapPin className="w-3 h-3 text-[#00A99D]" /> {tour.location}
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}