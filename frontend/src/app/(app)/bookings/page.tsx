// frontend/src/app/(app)/bookings/page.tsx
'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { BookingListCard } from '@/components/features/booking/BookingListCard';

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

export default function MyBookingsPage() {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const res = await api.get('/bookings/my-bookings');
                setBookings(res.data);
            } catch (err: any) {
                setError(err.response?.data?.message || 'ไม่สามารถโหลดประวัติการจองได้');
            } finally {
                setLoading(false);
            }
        };

        fetchBookings();
    }, []);

    if (loading) {
        return (
            <div className="container mx-auto py-12 px-4 max-w-4xl">
                <h1 className="text-3xl font-bold mb-8">การเดินทางของฉัน</h1>
                <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-40 bg-gray-100 animate-pulse rounded-xl"></div>
                    ))}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container mx-auto py-12 px-4 max-w-4xl text-center">
                <div className="bg-red-50 text-red-500 p-6 rounded-xl border border-red-100">
                    <h2 className="text-lg font-bold mb-2">เกิดข้อผิดพลาด</h2>
                    <p>{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto py-12 px-4 max-w-4xl">
            <h1 className="text-3xl font-bold mb-8 text-gray-800">การเดินทางของฉัน</h1>

            {bookings.length === 0 ? (
                <div className="text-center py-16 bg-gray-50 rounded-2xl border border-gray-100">
                    <h2 className="text-xl font-semibold text-gray-600 mb-2">ยังไม่มีประวัติการจอง</h2>
                    <p className="text-gray-400">เมื่อคุณทำการจองทัวร์ รายการของคุณจะแสดงที่นี่</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {bookings.map((booking) => (
                        <BookingListCard key={booking.id} booking={booking} />
                    ))}
                </div>
            )}
        </div>
    );
}
