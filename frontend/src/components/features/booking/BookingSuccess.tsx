// frontend/src/components/features/booking/BookingSuccess.tsx
import { CheckCircle2, Copy, FileText } from 'lucide-react';
import Link from 'next/link';

export const BookingSuccess = ({ bookingCode, totalAmount }: { bookingCode: string, totalAmount: number }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="mb-6 rounded-full bg-green-100 p-4 text-green-600">
        <CheckCircle2 size={64} />
      </div>
      
      <h1 className="mb-2 text-3xl font-bold text-gray-900">การจองของคุณเสร็จสมบูรณ์!</h1>
      <p className="mb-8 text-gray-600">เราได้รับข้อมูลการจองของคุณเรียบร้อยแล้ว กรุณาตรวจสอบอีเมลของคุณ</p>

      <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-4 flex justify-between border-b pb-4">
          <span className="text-gray-500">รหัสการจอง</span>
          <span className="flex items-center gap-2 font-mono font-bold text-blue-600">
            {bookingCode}
            <button onClick={() => navigator.clipboard.writeText(bookingCode)} className="text-gray-400 hover:text-blue-600">
              <Copy size={16} />
            </button>
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">ยอดชำระสุทธิ</span>
          <span className="text-xl font-bold text-gray-900">฿{totalAmount.toLocaleString()}</span>
        </div>
      </div>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link href="/bookings/my" className="flex items-center gap-2 rounded-xl bg-blue-600 px-8 py-3 font-bold text-white transition-hover hover:bg-blue-700">
          <FileText size={20} />
          ดูประวัติการจองของฉัน
        </Link>
        <Link href="/" className="rounded-xl border border-gray-200 bg-white px-8 py-3 font-bold text-gray-700 transition-hover hover:bg-gray-50">
          กลับหน้าหลัก
        </Link>
      </div>
    </div>
  );
};