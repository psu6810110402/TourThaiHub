"use client";

import React from 'react';

// ข้อมูลจำลองสำหรับการ์ด (Mock Data)
const mockBookings = [
    {
        id: 1,
        location: "ภูเก็ต",
        type: "ทริปวันเดียว",
        dates: "15 มี.ค. 2567 - 17 มี.ค. 2567",
        pax: 2,
        bookingId: "BK789012",
        price: "7000",
        image: "https://images.unsplash.com/photo-1589394815804-964ce0fae25c?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 2,
        location: "ภูเก็ต",
        type: "ทริปวันเดียว",
        dates: "15 มี.ค. 2567 - 17 มี.ค. 2567",
        pax: 2,
        bookingId: "BK789012",
        price: "7000",
        image: "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 3,
        location: "ภูเก็ต",
        type: "ทริปวันเดียว",
        dates: "15 มี.ค. 2567 - 17 มี.ค. 2567",
        pax: 2,
        bookingId: "BK789012",
        price: "7000",
        image: "https://images.unsplash.com/photo-1537956965359-7573183d1f57?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 4,
        location: "ภูเก็ต",
        type: "ทริปวันเดียว",
        dates: "15 มี.ค. 2567 - 17 มี.ค. 2567",
        pax: 2,
        bookingId: "BK789012",
        price: "7000",
        image: "https://images.unsplash.com/photo-1516815231560-8f41ec531527?auto=format&fit=crop&w=600&q=80"
    }
];

export default function MyBookingsPage() {
    return (
        <main className="min-h-screen bg-[#f8fafc] py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-8">

                {/* ส่วนหัวของหน้า */}
                <div className="mb-10">
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">รายการจองของคุณ</h1>
                    <p className="text-gray-500 text-sm font-medium">พบ {mockBookings.length} รายการที่บันทึกไว้</p>
                </div>

                {/* Grid ของการ์ดรายการจอง */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {mockBookings.map((booking) => (
                        <div key={booking.id} className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition-shadow">

                            {/* รูปภาพ */}
                            <div className="h-48 overflow-hidden">
                                <img
                                    src={booking.image}
                                    alt={booking.location}
                                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                                />
                            </div>

                            {/* รายละเอียด */}
                            <div className="p-5 flex-1 flex flex-col">
                                <h2 className="text-xl font-bold text-gray-800 mb-4">{booking.location}</h2>

                                <div className="space-y-2 mb-6">
                                    <p className="text-sm text-gray-400 font-medium ml-2">{booking.type}</p>
                                    <p className="text-sm text-gray-400 font-medium ml-2">{booking.dates}</p>
                                    <p className="text-sm text-gray-400 font-medium ml-2">ผู้เดินทาง {booking.pax} คน</p>
                                </div>

                                {/* รหัสการจอง และ ราคา */}
                                <div className="mt-auto border-t border-gray-100 pt-4 flex justify-between items-end mb-5">
                                    <p className="text-xs text-gray-500 font-medium">รหัสการจอง: {booking.bookingId}</p>
                                    <div className="text-right leading-none">
                                        <p className="text-lg font-bold text-[#12b886]">{booking.price} บาท</p>
                                        <p className="text-[10px] text-gray-400 mt-1">ราคารวม</p>
                                    </div>
                                </div>

                                {/* ปุ่มกด */}
                                <div className="grid grid-cols-2 gap-3 mt-auto">
                                    <button className="bg-[#12b886] hover:bg-[#0ca678] text-white py-2 rounded text-sm font-semibold transition-colors">
                                        ดูรายละเอียด
                                    </button>
                                    <button className="bg-red-500 hover:bg-red-600 text-white py-2 rounded text-sm font-semibold transition-colors">
                                        ยกเลิกการจอง
                                    </button>
                                </div>
                            </div>

                        </div>
                    ))}
                </div>

            </div>
        </main>
    );
}