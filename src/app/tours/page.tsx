"use client";

import React from 'react';
import Link from 'next/link';

export default function ToursListing() {
    const tours = [
        { location: 'ภูเก็ต', image: '/maya.jpg', duration: '12 ชั่วโมง', price: '3,500' },
        { location: 'ภูเก็ต', image: '/pp.png', duration: '5วัน 4คืน', price: '3,500' },
        { location: 'กรุงเทพมหานคร', image: '/bkk.webp', duration: '12 ชั่วโมง', price: '3,500' },
        { location: 'เชียงใหม่', image: '/chm.jpg', duration: '12 ชั่วโมง', price: '3,500' },
    ];

    return (
        <div className="min-h-screen bg-white font-sans text-gray-800">
            {/* 1. Banner & Search Section */}
            <section className="relative h-[450px] w-full flex items-center justify-center overflow-hidden">
                {/* ตรวจสอบให้แน่ใจว่าไฟล์ภาพชื่อ ocean-bg.jpg อยู่ในโฟลเดอร์ public
                   หากไฟล์เป็นนามสกุลอื่น (.png, .webp) ให้เปลี่ยนชื่อในโค้ดให้ตรงกัน 
                */}
                <img
                    src="/Ocean.jpg"
                    alt="ทัวร์ไทยฮับ Banner"
                    className="absolute inset-0 w-full h-full object-cover object-center"
                />

                {/* Overlay สีดำจางๆ เพื่อให้ช่อง Search ดูเด่นขึ้น */}
                <div className="absolute inset-0 bg-black/20"></div>

                <div className="relative z-10 w-full max-w-2xl px-4">
                    <div className="bg-white rounded-2xl shadow-2xl flex items-center p-2 backdrop-blur-sm bg-white/95">
                        <div className="flex-grow px-6 flex flex-col border-r border-gray-100">
                            <div className="flex items-center gap-2 mb-0.5">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="#17C671" className="text-teal-500"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" /></svg>
                                <span className="text-[10px] font-bold text-teal-500 uppercase tracking-wider">สถานที่</span>
                            </div>
                            <input
                                type="text"
                                placeholder="ค้นหาสถานที่ที่คุณจะไป"
                                className="outline-none text-sm py-1 bg-transparent placeholder-gray-400"
                            />
                        </div>
                        <button className="bg-[#17C671] hover:bg-[#14b063] p-4 rounded-xl text-white ml-2 transition-colors shadow-lg active:scale-95">
                            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
                        </button>
                    </div>
                </div>
            </section>

            {/* 2. Content Section */}
            <main className="max-w-7xl mx-auto px-4 py-16">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold text-gray-900 mb-8">ทัวร์ทั้งหมดของเรา</h2>
                    <div className="flex flex-wrap justify-center gap-3">
                        {['ภาคใต้', 'ภาคกลาง', 'ภาคเหนือ', 'ภาคอีสาน'].map((region) => (
                            <button key={region} className="px-8 py-2 border border-teal-400 text-teal-600 rounded-full text-sm font-medium hover:bg-teal-500 hover:text-white hover:shadow-md transition-all active:scale-95">
                                {region}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Tour Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {tours.map((tour, index) => (
                        <div key={index} className="group bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden hover:shadow-2xl transition-all duration-500 cursor-pointer">
                            <div className="h-52 overflow-hidden relative">
                                <img
                                    src={tour.image}
                                    alt={tour.location}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                />
                                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-bold text-teal-600 shadow-sm">
                                    แนะนำ
                                </div>
                            </div>
                            <div className="p-6 space-y-4">
                                <h3 className="font-bold text-gray-900 text-lg">{tour.location}</h3>
                                <div className="text-xs text-gray-500 space-y-2.5">
                                    <p className="flex items-center gap-3">
                                        <span className="text-teal-500">🕒</span> ระยะเวลา {tour.duration}
                                    </p>
                                    <p className="flex items-center gap-3">
                                        <span className="text-teal-500">🚐</span> บริการด้านการขนส่ง
                                    </p>
                                    <p className="flex items-center gap-3">
                                        <span className="text-teal-500">📋</span> โปรแกรมการเดินทาง 1 วัน
                                    </p>
                                </div>
                                <div className="pt-4 border-t border-gray-50 flex justify-between items-end">
                                    <div>
                                        <div className="text-yellow-400 text-xs mb-1">★★★★☆</div>
                                        <span className="text-[10px] text-gray-400 underline">584 reviews</span>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[#17C671] font-bold text-xl">{tour.price} บาท</p>
                                        <p className="text-[9px] text-gray-400 uppercase tracking-widest font-black">ต่อคน</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
}