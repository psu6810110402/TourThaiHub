// frontend/src/components/features/booking/BookingListCard.tsx
import Link from 'next/link';
import { format } from 'date-fns';
import { Calendar, Users, MapPin, Receipt, Clock, CheckCircle, XCircle, ArrowRight, Wallet } from 'lucide-react';
import Image from 'next/image';
import { getImageUrl } from '@/lib/utils';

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
    // Premium Status Badges mapping
    const getStatusConfig = (status: string, paymentStatus: string) => {
        if (status === 'CANCELLED') {
            return {
                bg: 'bg-rose-50',
                text: 'text-rose-600',
                border: 'border-rose-100',
                icon: <XCircle className="w-4 h-4" />,
                label: 'ยกเลิกแล้ว',
                glow: 'shadow-rose-100/50'
            };
        }

        if (status === 'CONFIRMED' || paymentStatus === 'PAID') {
            return {
                bg: 'bg-emerald-50',
                text: 'text-emerald-600',
                border: 'border-emerald-100',
                icon: <CheckCircle className="w-4 h-4" />,
                label: 'ยืนยันแล้ว',
                glow: 'shadow-emerald-100/50'
            };
        }

        if (paymentStatus === 'PENDING_VERIFICATION') {
            return {
                bg: 'bg-amber-50',
                text: 'text-amber-600',
                border: 'border-amber-100',
                icon: <Clock className="w-4 h-4" />,
                label: 'รอตรวจสอบสลิป',
                glow: 'shadow-amber-100/50'
            };
        }

        return {
            bg: 'bg-indigo-50',
            text: 'text-indigo-600',
            border: 'border-indigo-100',
            icon: <Wallet className="w-4 h-4" />,
            label: 'รอชำระเงิน',
            glow: 'shadow-indigo-100/50'
        };
    };

    const statusConfig = getStatusConfig(booking.status, booking.paymentStatus);
    const formattedDate = format(new Date(booking.schedule?.startDate || new Date()), 'dd MMM yyyy');
    const netPrice = booking.netPrice || booking.totalPrice || 0;
    const tourImage = getImageUrl(booking.schedule?.tour?.images?.[0]);
    const tourName = booking.schedule?.tour?.name || 'แพ็กเกจทัวร์';

    return (
        <div className="group relative bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col md:flex-row">
            {/* Image Container with hover effects */}
            <div className="w-full md:w-[280px] h-[200px] md:h-auto bg-gray-50 relative flex-shrink-0 overflow-hidden">
                {tourImage ? (
                    <>
                        <Image
                            src={tourImage}
                            alt={tourName}
                            fill
                            className="object-cover group-hover:scale-110 transition-transform duration-700 ease-in-out"
                        />
                        {/* Gradient overlay for better text contrast if we had text on image */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </>
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                        <MapPin className="w-10 h-10 text-gray-300" />
                    </div>
                )}

                {/* Floating Status Badge on Mobile */}
                <div className="absolute top-4 right-4 md:hidden">
                    <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border backdrop-blur-md shadow-lg
                        ${statusConfig.bg.replace('bg-', 'bg-/90')} ${statusConfig.text} ${statusConfig.border}`}>
                        {statusConfig.icon}
                        {statusConfig.label}
                    </span>
                </div>
            </div>

            {/* Content Container */}
            <div className="p-6 md:p-8 flex-1 flex flex-col justify-between relative bg-white">
                <div>
                    <div className="flex justify-between items-start gap-4 mb-4">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-gray-100 text-gray-600 text-[11px] font-mono font-bold tracking-wider">
                                    รหัสการจอง: {booking.bookingCode}
                                </span>
                                {booking.createdAt && (
                                    <span className="text-gray-400 text-xs">
                                        จองเมื่อ {format(new Date(booking.createdAt), 'dd/MM/yyyy')}
                                    </span>
                                )}
                            </div>
                            <h3 className="text-xl md:text-2xl font-bold text-gray-900 group-hover:text-[#00A99D] transition-colors line-clamp-2">
                                {tourName}
                            </h3>
                        </div>

                        {/* Desktop Status Badge */}
                        <div className="hidden md:block">
                            <span className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold border shadow-sm transition-all duration-300
                                ${statusConfig.bg} ${statusConfig.text} ${statusConfig.border} shadow-lg ${statusConfig.glow}`}>
                                {statusConfig.icon}
                                {statusConfig.label}
                            </span>
                        </div>
                    </div>

                    {/* Meta details nicely spaced */}
                    <div className="flex flex-wrap items-center gap-6 mt-6">
                        <div className="flex items-center gap-2.5 text-gray-600">
                            <div className="p-2 rounded-xl bg-teal-50 text-teal-600">
                                <Calendar className="w-4 h-4" />
                            </div>
                            <div>
                                <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wider mb-0.5">วันเดินทาง</p>
                                <p className="text-sm font-bold text-gray-800">{formattedDate}</p>
                            </div>
                        </div>
                        <div className="hidden sm:block w-px h-10 bg-gray-100"></div>
                        <div className="flex items-center gap-2.5 text-gray-600">
                            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                                <Users className="w-4 h-4" />
                            </div>
                            <div>
                                <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wider mb-0.5">ผู้เดินทาง</p>
                                <p className="text-sm font-bold text-gray-800">{booking.totalPeople} ท่าน</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Section: Price & Action */}
                <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-gray-500 font-medium mb-1">ราคาสุทธิ</p>
                        <div className="flex items-baseline gap-1">
                            <span className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight">
                                ฿{netPrice.toLocaleString()}
                            </span>
                        </div>
                    </div>
                    <Link
                        href={`/bookings/${booking.id}`}
                        className="group/btn relative inline-flex items-center justify-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-xl font-bold transition-all hover:bg-gray-800 hover:shadow-lg hover:shadow-gray-900/20 active:scale-95 overflow-hidden"
                    >
                        <span className="relative z-10 flex items-center gap-2">
                            ดูรายละเอียด
                            <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                        </span>
                    </Link>
                </div>
            </div>
        </div>
    );
}
