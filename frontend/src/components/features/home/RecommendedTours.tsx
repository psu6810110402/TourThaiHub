"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Star, MapPin, Heart, Clock } from "lucide-react";

// Mock Data 8 รายการ (ตามแผน 6-8 TourCard) 
const MOCK_POPULAR = [
    { id: 1, title: "ภูเก็ต พรีเมียม", location: "ภูเก็ต", time: "3 วัน 2 คืน", rating: 4.8, price: 3500, img: "/Phuket.png" },
    { id: 2, title: "กระบี่ วันเดย์ทริป", location: "กระบี่", time: "1 วันเต็ม", rating: 4.9, price: 1200, img: "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?q=80&w=500" },
    { id: 3, title: "ล่องเรือพังงา", location: "พังงา", time: "1 วันเต็ม", rating: 4.7, price: 1500, img: "https://images.unsplash.com/photo-1518391846015-55a9cc003b25?q=80&w=500" },
    { id: 4, title: "เกาะพีพี พักหรู", location: "กระบี่", time: "2 วัน 1 คืน", rating: 5.0, price: 4500, img: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?q=80&w=500" },
    { id: 5, title: "ดอยอินทนนท์", location: "เชียงใหม่", time: "1 วันเต็ม", rating: 4.6, price: 900, img: "https://images.unsplash.com/photo-1528127269322-539801943592?q=80&w=500" },
    { id: 6, title: "วัดพระแก้ว", location: "กรุงเทพฯ", time: "ครึ่งวัน", rating: 4.8, price: 500, img: "https://images.unsplash.com/photo-1563492065599-3520f775eeed?q=80&w=500" },
    { id: 7, title: "เขื่อนเชี่ยวหลาน", location: "สุราษฎร์ธานี", time: "2 วัน 1 คืน", rating: 4.9, price: 2900, img: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=500" },
    { id: 8, title: "กาญจนบุรี แพเปียก", location: "กาญจนบุรี", time: "2 วัน 1 คืน", rating: 4.7, price: 1800, img: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=500" },
];

export default function RecommendedTours() {
    const [tours, setTours] = useState(MOCK_POPULAR);

    // TODO: เชื่อมต่อ GET /api/tours/popular (BE2) [cite: 23, 67]
    /*
    useEffect(() => {
        fetch('/api/tours/popular')
            .then(res => res.json())
            .then(data => setTours(data));
    }, []);
    */

    return (
        <section className="py-16 px-6 max-w-7xl mx-auto w-full bg-white">
            <div className="mb-10">
                <h2 className="text-3xl font-black text-gray-900 mb-2">ทัวร์ยอดนิยม</h2>
                <p className="text-gray-500 font-medium">ทัวร์ที่มียอดจองสูงสุดในขณะนี้ </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {tours.map((tour) => (
                    <Link href={`/tours/${tour.id}`} key={tour.id}
                        className="group bg-white rounded-3xl border border-gray-100 overflow-hidden hover:shadow-2xl transition-all duration-500 flex flex-col h-full">
                        <div className="relative h-48 w-full">
                            <Image src={tour.img} alt={tour.title} fill className="object-cover group-hover:scale-110 transition-transform duration-700" unoptimized />
                            <div className="absolute top-4 right-4 bg-white/80 backdrop-blur-md p-2 rounded-full text-gray-400 hover:text-red-500 transition-colors">
                                <Heart className="w-4 h-4" />
                            </div>
                        </div>

                        <div className="p-5 flex flex-col flex-1">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-bold text-gray-900 group-hover:text-[#00A99D] transition-colors">{tour.title}</h3>
                                <div className="flex items-center text-xs font-bold text-yellow-600">
                                    <Star className="w-3 h-3 fill-current mr-1" /> {tour.rating}
                                </div>
                            </div>

                            <div className="flex items-center gap-1.5 text-gray-400 text-xs mb-4">
                                <MapPin className="w-3 h-3" /> {tour.location}
                            </div>

                            <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
                                <div className="flex items-center text-gray-400 text-[10px] font-bold uppercase">
                                    <Clock className="w-3 h-3 mr-1" /> {tour.time}
                                </div>
                                <div className="text-[#00A99D] font-black text-lg">
                                    {tour.price.toLocaleString()} ฿
                                </div>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );
}