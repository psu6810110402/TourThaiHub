/* eslint-disable @typescript-eslint/no-explicit-any */
// frontend/src/app/(app)/bookings/page.tsx
'use client';

import { useState, useEffect, useMemo } from 'react';
import api from '@/lib/api';
import { BookingListCard } from '@/components/features/booking/BookingListCard';
import { BaggageClaim, Search, Compass, RefreshCw } from 'lucide-react';
import Link from 'next/link';

interface Booking {
    id: string;
    bookingCode: string;
    totalPrice: number;
    netPrice: number;
    status: string;
    paymentStatus: string;
    createdAt: string;
    totalPeople: number;
    schedule: {
        startDate: string;
        endDate: string | null;
        tour: {
            name: string;
            images: string[];
        };
    };
}

type FilterTab = 'ALL' | 'PENDING' | 'CONFIRMED' | 'CANCELLED';

export default function MyBookingsPage() {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState<FilterTab>('ALL');
    const [searchQuery, setSearchQuery] = useState('');

    const fetchBookings = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await api.get('/bookings/my-bookings');
            if (Array.isArray(res.data)) {
                setBookings(res.data);
            } else if (res.data && Array.isArray(res.data.data)) {
                setBookings(res.data.data);
            } else {
                setBookings(res.data);
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'ไม่สามารถโหลดประวัติการจองได้');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    // Filter logic based on tabs and search
    const filteredBookings = useMemo(() => {
        if (!Array.isArray(bookings)) return [];

        return bookings.filter(booking => {
            // First apply tab filter
            let passesTab = true;
            if (activeTab === 'PENDING') {
                passesTab = booking.status === 'PENDING' || booking.paymentStatus === 'UNPAID' || booking.paymentStatus === 'PENDING_VERIFICATION';
            } else if (activeTab === 'CONFIRMED') {
                passesTab = booking.status === 'CONFIRMED' || booking.paymentStatus === 'PAID';
            } else if (activeTab === 'CANCELLED') {
                passesTab = booking.status === 'CANCELLED';
            }

            // Then apply search query filter
            const tourName = booking.schedule?.tour?.name || '';
            const code = booking.bookingCode || '';
            const passesSearch = searchQuery.trim() === '' ||
                code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                tourName.toLowerCase().includes(searchQuery.toLowerCase());

            return passesTab && passesSearch;
        });
    }, [bookings, activeTab, searchQuery]);

    const TABS = [
        { id: 'ALL', label: 'ทั้งหมด', count: Array.isArray(bookings) ? bookings.length : 0 },
        { id: 'PENDING', label: 'รอชำระ/รอตรวจสอบ', count: Array.isArray(bookings) ? bookings.filter(b => b.status === 'PENDING' || b.paymentStatus === 'UNPAID' || b.paymentStatus === 'PENDING_VERIFICATION').length : 0 },
        { id: 'CONFIRMED', label: 'เสร็จสิ้น/ยืนยันแล้ว', count: Array.isArray(bookings) ? bookings.filter(b => b.status === 'CONFIRMED' || b.paymentStatus === 'PAID').length : 0 },
        { id: 'CANCELLED', label: 'ยกเลิก', count: Array.isArray(bookings) ? bookings.filter(b => b.status === 'CANCELLED').length : 0 },
    ];

    return (
        <div className="min-h-screen bg-gray-50/50 pb-20">
            {/* Header Area with Premium styling */}
            <div className="bg-white border-b border-gray-200/60 pt-12 pb-6 px-4 mb-8">
                <div className="container mx-auto max-w-4xl">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-3 bg-teal-50 rounded-2xl text-teal-600">
                                    <BaggageClaim className="w-8 h-8" />
                                </div>
                                <div>
                                    <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">
                                        การเดินทางของฉัน
                                    </h1>
                                    <p className="text-gray-500 mt-1 font-medium">
                                        จัดการและติดตามประวัติการจองทัวร์ของคุณ
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Search Bar */}
                        <div className="relative w-full md:w-72">
                            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                <Search className="h-4 w-4 text-gray-400" />
                            </div>
                            <input
                                type="text"
                                placeholder="ค้นหารหัส หรือชื่อทัวร์..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-gray-100 hover:bg-gray-200 focus:bg-white border-transparent focus:border-teal-500 focus:ring-2 focus:ring-teal-200 rounded-xl transition-all duration-200 text-sm font-medium"
                            />
                        </div>
                    </div>

                    {/* Filter Tabs */}
                    <div className="flex overflow-x-auto hide-scrollbar gap-2 mt-8 -mb-6 pb-6">
                        {TABS.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as FilterTab)}
                                className={`flex items-center gap-2 px-5 py-2.5 rounded-full whitespace-nowrap text-sm font-bold transition-all
                                ${activeTab === tab.id
                                        ? 'bg-gray-900 text-white shadow-md'
                                        : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'}`}
                            >
                                {tab.label}
                                <span className={`px-2 py-0.5 rounded-full text-[10px] 
                                    ${activeTab === tab.id ? 'bg-gray-700 text-white' : 'bg-gray-100 text-gray-500 font-bold'}`}>
                                    {tab.count}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 max-w-4xl">
                {/* Content Area */}
                {loading ? (
                    <div className="space-y-6">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="bg-white rounded-3xl p-6 border border-gray-100 h-56 flex flex-col md:flex-row gap-6 animate-pulse">
                                <div className="w-full md:w-64 h-full bg-gray-200 rounded-2xl"></div>
                                <div className="flex-1 py-2 flex flex-col justify-between">
                                    <div className="space-y-4">
                                        <div className="h-4 bg-gray-200 w-1/4 rounded-full"></div>
                                        <div className="h-8 bg-gray-200 w-3/4 rounded-full"></div>
                                        <div className="flex gap-4">
                                            <div className="h-5 bg-gray-200 w-24 rounded-full"></div>
                                            <div className="h-5 bg-gray-200 w-24 rounded-full"></div>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-end mt-6">
                                        <div className="h-8 bg-gray-200 w-32 rounded-lg"></div>
                                        <div className="h-12 bg-gray-200 w-36 rounded-xl"></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : error ? (
                    <div className="bg-rose-50 border border-rose-100 p-8 rounded-3xl text-center max-w-2xl mx-auto">
                        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 text-rose-500 shadow-sm border border-rose-100">
                            <span className="text-2xl">😕</span>
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 mb-2">อ๊ะ! มีบางอย่างผิดพลาด</h2>
                        <p className="text-gray-600 mb-6">{error}</p>
                        <button
                            onClick={fetchBookings}
                            className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 hover:bg-gray-800 text-white font-bold rounded-xl transition-all"
                        >
                            <RefreshCw className="w-4 h-4" /> ลองใหม่อีกครั้ง
                        </button>
                    </div>
                ) : filteredBookings.length === 0 ? (
                    <div className="bg-white border border-gray-100 p-12 rounded-[2.5rem] text-center shadow-sm max-w-2xl mx-auto mt-8 flex flex-col items-center">
                        <div className="w-24 h-24 bg-teal-50 rounded-full flex items-center justify-center mb-6 text-teal-600">
                            <Compass className="w-12 h-12" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-3">ไม่พบรายการจอง</h2>
                        <p className="text-gray-500 mb-8 max-w-md">
                            {searchQuery || activeTab !== 'ALL'
                                ? 'ไม่พบการจองที่ตรงกับเงื่อนไขการค้นหาของคุณ ลองเปลี่ยนตัวกรองดูสิ'
                                : 'คุณยังไม่มีประวัติการจองทัวร์กับเรา มาเรื่มต้นการเดินทางที่น่าประทับใจไปพร้อมกันเถอะ!'}
                        </p>
                        {searchQuery || activeTab !== 'ALL' ? (
                            <button
                                onClick={() => { setActiveTab('ALL'); setSearchQuery(''); }}
                                className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-xl transition-all"
                            >
                                ล้างตัวกรองทั้งหมด
                            </button>
                        ) : (
                            <Link
                                href="/tours"
                                className="px-8 py-3.5 bg-teal-500 hover:bg-teal-600 shadow-lg shadow-teal-500/30 text-white font-bold rounded-xl transition-all hover:-translate-y-1"
                            >
                                ค้นหาทัวร์ที่ใช่เลย!
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {filteredBookings.map((booking) => (
                            <BookingListCard key={booking.id} booking={booking} />
                        ))}

                        {filteredBookings.length > 0 && (
                            <div className="text-center pt-8 pb-4">
                                <p className="text-sm font-medium text-gray-400">
                                    แสดง {filteredBookings.length} รายการจากทั้งหมด
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
