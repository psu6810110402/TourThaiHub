'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Heart,
  Star,
  Clock,
  Truck,
  Users,
  Phone,
  Mail,
  // ไอคอนโซเชียลถูกลบออกไปแล้ว
} from 'lucide-react';

type SavedTour = {
  id: number;
  title: string;
  duration: string;
  service: string;
  package: string;
  rating: number; // 0-5
  reviews: number;
  price: number;
  image: string;
  tourHref?: string; // ไว้ลิงก์ไปหน้า detail
};

const initialSavedTours: SavedTour[] = [
  {
    id: 1,
    title: 'ภูเก็ต',
    duration: '12 ชั่วโมง',
    service: 'บริการด้านการขนส่ง',
    package: 'โปรแกรมการเดินทาง 1 วัน',
    rating: 4,
    reviews: 584,
    price: 3500,
    image:
      'https://images.unsplash.com/photo-1589394815804-030761e42831?q=80&w=400',
    tourHref: '/tours/1',
  },
  {
    id: 2,
    title: 'ภูเก็ต',
    duration: '5 วัน 4 คืน',
    service: 'บริการด้านการขนส่ง',
    package: 'แพ็กเกจสำหรับครอบครัว',
    rating: 4,
    reviews: 584,
    price: 3500,
    image:
      'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?q=80&w=400',
    tourHref: '/tours/2',
  },
  {
    id: 3,
    title: 'ภูเก็ต',
    duration: '12 ชั่วโมง',
    service: 'บริการด้านการขนส่ง',
    package: 'โปรแกรมการเดินทาง 1 วัน',
    rating: 4,
    reviews: 584,
    price: 3500,
    image:
      'https://images.unsplash.com/photo-1510379872535-9310ef01121d?q=80&w=400',
    tourHref: '/tours/3',
  },
  {
    id: 4,
    title: 'ภูเก็ต',
    duration: '7 วัน 6 คืน',
    service: 'บริการด้านการขนส่ง',
    package: 'แพ็กเกจสำหรับครอบครัว',
    rating: 4,
    reviews: 584,
    price: 3500,
    image:
      'https://images.unsplash.com/photo-1537996194471-e657df975ab4?q=80&w=400',
    tourHref: '/tours/4',
  },
];

export default function WishlistPage() {
  const [tours, setTours] = useState<SavedTour[]>(initialSavedTours);

  const count = tours.length;

  const handleRemove = (id: number) => {
    setTours((prev) => prev.filter((t) => t.id !== id));
    // TODO (ต่อ API ทีหลัง):
    // await fetch(`/api/wishlist/${id}`, { method: 'DELETE' })
  };

  const formatPrice = useMemo(
    () => (price: number) => `${price.toLocaleString('th-TH')} บาท`,
    []
  );

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Main Content */}
      <main className="flex-grow max-w-7xl mx-auto px-6 py-12 w-full">
        <h1 className="text-4xl font-bold text-[#1e293b] mb-2">
          รายการโปรดของคุณ
        </h1>
        <p className="text-gray-600 mb-10">พบ {count} รายการที่บันทึกไว้</p>

        {/* Empty State */}
        {count === 0 ? (
          <div className="border border-gray-200 rounded-2xl p-10 text-center">
            <Heart className="mx-auto text-gray-300 mb-4" size={48} />
            <p className="text-gray-600 font-semibold mb-2">
              ยังไม่มีรายการโปรด
            </p>
            <p className="text-gray-500 text-sm mb-6">
              ลองกลับไปค้นหาทัวร์ที่ชอบแล้วกดบันทึกไว้ได้เลย
            </p>
            <Link
              href="/discover"
              className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#00A99D] text-white font-semibold hover:opacity-90 transition"
            >
              ไปค้นหาทัวร์
            </Link>
          </div>
        ) : (
          // Saved Tours Grid
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {tours.map((tour) => (
              <div
                key={tour.id}
                className="bg-white rounded-lg shadow-md border border-gray-100 overflow-hidden flex flex-col"
              >
                {/* Image Section */}
                <div className="relative h-48">
                  <img
                    src={tour.image}
                    alt={tour.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />

                  {/* Remove Button */}
                  <button
                    type="button"
                    onClick={() => handleRemove(tour.id)}
                    className="absolute top-3 right-3 bg-white/90 hover:bg-white p-2 rounded-full shadow transition"
                    aria-label="ลบออกจากรายการโปรด"
                    title="ลบออกจากรายการโปรด"
                  >
                    <Heart className="w-5 h-5 fill-rose-500 stroke-rose-500" />
                  </button>
                </div>

                {/* Content Section */}
                <div className="p-4 flex flex-col flex-grow">
                  <h3 className="text-xl font-semibold text-gray-800 mb-4">
                    {tour.title}
                  </h3>

                  {/* Details List */}
                  <div className="space-y-2 mb-6 text-sm text-gray-500">
                    <div className="flex items-center gap-2">
                      <Clock size={16} /> ระยะเวลา {tour.duration}
                    </div>
                    <div className="flex items-center gap-2">
                      <Truck size={16} /> {tour.service}
                    </div>
                    <div className="flex items-center gap-2">
                      <Users size={16} /> {tour.package}
                    </div>
                  </div>

                  {/* Rating & Price */}
                  <div className="mt-auto border-t pt-4">
                    <div className="flex justify-between items-end">
                      <div>
                        <div className="flex text-teal-400 mb-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              size={14}
                              fill={i < tour.rating ? 'currentColor' : 'none'}
                              className="stroke-current"
                            />
                          ))}
                        </div>
                        <span className="text-xs text-gray-400">
                          {tour.reviews} reviews
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="text-[#00A99D] font-bold text-xl">
                          {formatPrice(tour.price)}
                        </p>
                        <p className="text-[10px] text-gray-400">ต่อคน</p>
                      </div>
                    </div>

                    <Link
                      href={tour.tourHref ?? `/tours/${tour.id}`}
                      className="block w-full mt-4 text-sm font-bold text-gray-800 hover:underline text-right"
                    >
                      ดูรายละเอียด
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#1a2b3c] text-white pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 border-b border-gray-700 pb-12 mb-8">
          <div>
            <h2 className="text-xl font-bold mb-4">TourThaiHub</h2>
            <p className="text-gray-400 text-sm leading-relaxed">
              บริษัททัวร์ชั้นนำของประเทศไทย ให้บริการมากกว่า 15 ปี
            </p>
          </div>
          <div>
            <h3 className="font-bold mb-4">เมนูลัด</h3>
            <ul className="text-gray-400 text-sm space-y-2">
              <li>
                <Link href="/" className="hover:text-white transition">
                  หน้าแรก
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition">
                  เกี่ยวกับเรา
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition">
                  ติดต่อเรา
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold mb-4">หมวดหมู่</h3>
            <ul className="text-gray-400 text-sm space-y-2">
              <li>ทริป 1 วัน</li>
              <li>แพ็กเกจทริป</li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold mb-4">ติดต่อ</h3>
            <ul className="text-gray-400 text-sm space-y-3">
              <li className="flex items-center gap-2">
                <Phone size={16} /> 02-xxx-xxxx
              </li>
              <li className="flex items-center gap-2">
                <Mail size={16} /> info@tourhub.co.th
              </li>
              <li className="flex items-center gap-2">
                <Clock size={16} /> เปิดบริการทุกเวลา
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4 text-gray-500 text-xs">
          <p>Copyright 2026 TourThaiHub. All Rights Reserved</p>
          {/* ส่วนของไอคอนโซเชียลมีเดียถูกลบออกไปแล้ว */}
        </div>
      </footer>
    </div>
  );
}