'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, Compass, Star, MapPin, Loader2 } from 'lucide-react';
import { useWishlist } from '@/hooks/useWishlist';
import { TourCard } from '@/components/features/tours/TourCard';

export default function WishlistPage() {
  const { wishlist, loading, error } = useWishlist();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50/50 flex flex-col items-center justify-center">
        <Loader2 className="w-12 h-12 text-rose-500 animate-spin mb-4" />
        <p className="text-slate-500 font-medium animate-pulse text-lg">กำลังโหลดรายการโปรดของคุณ...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20 relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute top-0 right-0 -mr-32 -mt-32 w-96 h-96 bg-red-100 rounded-full blur-3xl opacity-50 z-0 pointer-events-none" />
      <div className="absolute bottom-40 left-0 -ml-32 w-72 h-72 bg-rose-100 rounded-full blur-3xl opacity-50 z-0 pointer-events-none" />

      {/* Header Area */}
      <div className="bg-white/80 backdrop-blur-md border-b border-gray-200/60 pt-16 pb-8 px-4 mb-8 relative z-10">
        <div className="container mx-auto max-w-7xl">
          <div className="flex items-center gap-4">
            <div className="p-3.5 bg-gradient-to-br from-rose-400 to-red-500 rounded-2xl text-white shadow-lg shadow-rose-500/30">
              <Heart className="w-8 h-8 fill-white" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold text-[#1E293B] tracking-tight">
                รายการโปรดของคุณ
              </h1>
              <p className="text-gray-500 mt-1 font-medium text-lg">
                {wishlist.length > 0 
                  ? `คุณมี ${wishlist.length} รายการที่บันทึกไว้` 
                  : "ทัวร์ที่ใฝ่ฝัน เตรียมพร้อมสำหรับการผจญภัย"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="container mx-auto px-4 max-w-7xl relative z-10">
        {wishlist.length === 0 ? (
          <div className="relative bg-white rounded-[3rem] p-12 overflow-hidden shadow-2xl shadow-rose-100/40 border border-rose-50/60 text-center flex flex-col items-center justify-center min-h-[500px] mt-12">
            {/* Floating Icons in Background */}
            <div className="absolute top-10 left-10 text-rose-100 animate-pulse delay-75">
              <MapPin size={40} />
            </div>
            <div className="absolute bottom-12 right-12 text-rose-100 animate-pulse delay-300">
              <Star size={48} className="fill-rose-50" />
            </div>
            <div className="absolute top-1/4 right-32 text-rose-50 animate-bounce duration-1000">
              <Compass size={32} />
            </div>

            <div className="relative z-20 mb-8 mt-4">
              <div className="relative">
                <div className="w-32 h-32 bg-rose-50 rounded-[2.5rem] rotate-12 absolute -inset-2 -z-10 animate-pulse" />
                <div className="w-24 h-24 bg-gradient-to-tr from-rose-400 to-red-500 rounded-3xl flex items-center justify-center shadow-2xl shadow-rose-500/40 transform -rotate-6 transition-transform hover:rotate-0 duration-300">
                  <Heart className="w-12 h-12 text-white fill-white" />
                </div>
              </div>
            </div>

            <h2 className="text-3xl font-black text-[#1E293B] mb-4 tracking-tight">ไม่มีรายการโปรดในตอนนี้</h2>
            <p className="text-lg text-gray-500 max-w-md mx-auto mb-10 font-medium">
              ค้นหาดวงดาวแห่งการเดินทางของคุณ แล้วกดที่รูป <Heart className="inline w-5 h-5 text-rose-500 mx-1" /> เพื่อบันทึกทัวร์ที่คุณหลงรักเก็บไว้ที่นี่
            </p>

            <Link
              href="/tours"
              className="group relative inline-flex items-center justify-center px-10 py-4 font-black uppercase tracking-widest text-white transition-all overflow-hidden rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 shadow-xl shadow-rose-500/30 hover:shadow-rose-500/50 hover:-translate-y-1 active:scale-95"
            >
              <span className="relative z-10 flex items-center gap-2">
                <Compass className="w-5 h-5 transition-transform group-hover:rotate-45 duration-500" />
                เริ่มสำรวจทัวร์ใหม่ๆ
              </span>
              <div className="absolute inset-0 bg-white/20 transform -skew-x-12 -translate-x-full group-hover:animate-shine relative z-0" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-fade-in-up">
            {wishlist.map((item) => (
              <TourCard key={item.id} tour={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
