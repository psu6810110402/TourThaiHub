// frontend/src/components/features/booking/BookingListCard.tsx
import Link from 'next/link';
import { format } from 'date-fns';
import { Calendar, Users, MapPin, Receipt, Clock, CheckCircle, XCircle } from 'lucide-react';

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

export function BookingListCard({ booking }: { booking: Booking }) {
    // Utility for status color
    const getStatusBadge = (status: string, paymentStatus: string) => {
        if (status === 'CANCELLED') {
            return (
                <span className="flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium">
                    <XCircle size={16} /> ยกเลิกแล้ว
                </span>
            );
        }

        if (status === 'CONFIRMED' || paymentStatus === 'PAID') {
            return (
                <span className="flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                    <CheckCircle size={16} /> ยืนยันแล้ว
                </span>
            );
        }

        if (paymentStatus === 'PENDING_VERIFICATION') {
            return (
                <span className="flex items-center gap-1 px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-medium">
                    <Clock size={16} /> รอตรวจสอบสลิป
                </span>
            );
        }

        return (
            <span className="flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium">
                <Receipt size={16} /> รอชำระเงิน
            </span>
        );
    };

    const formattedDate = format(new Date(booking.schedule.startDate), 'dd MMM yyyy');

    return (
        <div className="border border-gray-100 bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col md:flex-row">
            <div className="w-full md:w-48 h-48 md:h-auto bg-gray-200 relative flex-shrink-0">
                {booking.schedule.tour.images?.[0] ? (
                    <img
                        src={booking.schedule.tour.images[0]}
                        alt={booking.schedule.tour.name}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <MapPin size={32} />
                    </div>
                )}
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                    <div className="flex justify-between items-start mb-2">
                        <div>
                            <p className="text-xs text-gray-500 font-mono mb-1">รหัสการจอง: {booking.bookingCode}</p>
                            <h3 className="text-xl font-bold text-gray-900">{booking.schedule.tour.name}</h3>
                        </div>
                        {getStatusBadge(booking.status, booking.paymentStatus)}
                    </div>

                    <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                            <Calendar size={18} className="text-blue-500" />
                            <span>{formattedDate}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Users size={18} className="text-blue-500" />
                            <span>{booking.totalPeople} ท่าน</span>
                        </div>
                    </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t pt-4">
                    <div>
                        <p className="text-sm text-gray-500">ราคาสุทธิ</p>
                        <p className="text-2xl font-bold text-blue-600">฿{booking.netPrice.toLocaleString()}</p>
                    </div>
                    <Link
                        href={`/bookings/${booking.id}`}
                        className="px-6 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-lg font-medium transition-colors"
                    >
                        ดูรายละเอียด
                    </Link>
                </div>
            </div>
        </div>
    );
}
