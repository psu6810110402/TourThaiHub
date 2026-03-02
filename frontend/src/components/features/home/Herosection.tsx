"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { MapPin } from "lucide-react";

export default function HeroSection() {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState("");

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery) {
            router.push(`/tours?search=${encodeURIComponent(searchQuery)}`);
        } else {
            router.push("/tours");
        }
    };

    return (
        <section className="relative w-full h-[65vh] min-h-[500px] flex items-center justify-center">
            {/* 1. Background Image */}
            <Image
                src="/Maya.jpg"
                alt="Beautiful Beach Hero"
                fill
                className="object-cover object-top"
                priority
            />

            {/* 2. Overlays (ฟุ้งน้อยลง) */}
            <div className="absolute inset-0 bg-black/20 z-0" />
            <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#f8fafc] to-transparent z-0" />

            {/* 3. Welcome Text & CTA Button */}
            <div className="relative z-10 text-center text-white px-4 -mt-10">
                <h1 className="text-4xl md:text-6xl font-bold mb-4 drop-shadow-lg">
                    TourThaiHub
                </h1>
                <p className="text-lg md:text-xl font-medium drop-shadow-md mb-8">
                    ค้นพบประสบการณ์การเดินทางที่น่าประทับใจไปกับเรา
                </p>

                <button
                    suppressHydrationWarning
                    onClick={() => router.push('/tours')}
                    className="bg-[#00A99D] hover:bg-teal-500 text-white px-10 py-3.5 rounded-full font-bold transition-all transform hover:scale-105 shadow-xl inline-block"
                >
                    เริ่มค้นหาทัวร์เลย
                </button>
            </div>

            {/* 4. Search Form Area */}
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
                        className="w-full md:w-auto px-10 py-3.5 bg-[#00A99D] hover:bg-teal-500 text-white font-bold rounded-xl transition-colors shadow-lg shadow-teal-500/30 whitespace-nowrap"
                    >
                        ค้นหา
                    </button>
                </form>
            </div>
        </section>
    );
}