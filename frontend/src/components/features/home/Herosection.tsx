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
        src="/maya.jpg"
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
          onClick={() => router.push("/tours")}
          className="bg-[#00A99D] hover:bg-teal-500 text-white px-10 py-3.5 rounded-full font-bold transition-all transform hover:scale-105 shadow-xl inline-block"
        >
          เริ่มค้นหาทัวร์เลย
        </button>
      </div>
    </section>
  );
}
