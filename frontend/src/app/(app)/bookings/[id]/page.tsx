/* eslint-disable @typescript-eslint/no-explicit-any */
// frontend/src/app/(app)/bookings/[id]/page.tsx
"use client";

import { useState, useEffect, use } from "react";
import api from "@/lib/api";
import { ArrowLeft, MapPin, Users, Calendar, Banknote, AlertCircle, RefreshCw } from "lucide-react";
import Link from "next/link";
import { CancelConfirmModal } from "@/components/ui/CancelConfirmModal";
import RefundModal from "@/components/features/booking/RefundModal";

export default function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isCancelModalOpen, setCancelModalOpen] = useState(false);
  const [isCanceling, setIsCanceling] = useState(false);
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);

  const handleCancel = async () => {
    setIsCanceling(true);
    try {
      await api.post(`/bookings/${resolvedParams.id}/cancel`);
      // Update local state instead of full reload to show user
      setBooking((prev: any) => ({ ...prev, status: "CANCELLED" }));
      setCancelModalOpen(false);
    } catch (err: any) {
      alert(err.response?.data?.message || "ไม่สามารถยกเลิกได้");
      setCancelModalOpen(false);
    } finally {
      setIsCanceling(false);
    }
  };

  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchBookingDetails = async () => {
    try {
      const res = await api.get(`/bookings/${resolvedParams.id}`);
      setBooking(res.data);
      setLastUpdated(new Date());
    } catch (err: any) {
      setError(err.response?.data?.message || "ไม่พบข้อมูลการจองนี้");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookingDetails();

    // Auto-refresh every 15 seconds
    const interval = setInterval(() => {
      fetchBookingDetails();
    }, 15_000);

    return () => clearInterval(interval);
  }, [resolvedParams.id]);

  if (loading)
    return (
      <div className="container mx-auto py-12 px-4 animate-pulse h-screen">
        กำลังโหลดข้อมูล...
      </div>
    );
  if (error || !booking)
    return (
      <div className="container mx-auto py-12 px-4 text-red-500 text-center">
        {error}
      </div>
    );

  return (
    <div className="container mx-auto py-12 px-4 max-w-5xl">
      <Link
        href="/bookings"
        className="inline-flex items-center text-gray-500 hover:text-gray-800 mb-6 transition-colors font-medium"
      >
        <ArrowLeft size={18} className="mr-2" /> กลับไปหน้ารายการ
      </Link>

      {/* Auto-refresh indicator */}
      {lastUpdated && (
        <div className="flex items-center gap-2 text-xs text-gray-400 mb-4">
          <RefreshCw size={12} className="animate-spin-slow" />
          <span>อัปเดตล่าสุด: {lastUpdated.toLocaleTimeString('th-TH')} (รีเฟรชอัตโนมัติทุก 15 วินาที)</span>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8">
        {/* เลย์เอาต์หลัก ซ้าย: รายละเอียด, ขวา: Timeline */}
        <div className="flex-1 space-y-6">
          <div className="bg-white border rounded-2xl p-6 shadow-sm">
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-sm text-gray-500 font-mono mb-1">
                  รหัสการจอง: {booking.bookingCode}
                </p>
                <h1 className="text-2xl font-bold text-gray-900">
                  {booking.schedule.tour.name}
                </h1>
              </div>
              <span
                className={`px-4 py-1.5 rounded-full text-sm font-bold shadow-sm ${
                  booking.status === "CONFIRMED"
                    ? "bg-green-100 text-green-700"
                    : booking.status === "CANCELLED"
                      ? "bg-red-100 text-red-700"
                      : booking.status === "REFUND_REQUESTED"
                        ? "bg-orange-100 text-orange-700 animate-pulse"
                        : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {booking.status === "PENDING"
                  ? "กำลังดำเนินการ"
                  : booking.status === "REFUND_REQUESTED"
                    ? "⚠️ ขอคืนเงินแล้ว"
                    : booking.status === "CONFIRMED"
                      ? "ยืนยันแล้ว"
                      : booking.status === "CANCELLED" 
                        ? "ยกเลิกแล้ว" 
                        : booking.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-y-6 gap-x-4 border-t pt-6">
              <div>
                <p className="text-sm text-gray-500 flex items-center gap-1 mb-1">
                  <Calendar size={16} /> วันที่เดินทาง
                </p>
                <p className="font-semibold text-gray-900">
                  {new Date(booking.schedule.startDate).toLocaleDateString(
                    "th-TH",
                    { dateStyle: "long" },
                  )}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 flex items-center gap-1 mb-1">
                  <Users size={16} /> จำนวนผู้เดินทาง
                </p>
                <p className="font-semibold text-gray-900">
                  {booking.totalPeople} ท่าน
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 flex items-center gap-1 mb-1">
                  <MapPin size={16} /> ข้อมูลติดต่อ
                </p>
                <p className="font-semibold text-gray-900">
                  {booking.contactName}
                </p>
                <p className="text-sm text-gray-600">{booking.contactPhone}</p>
                <p className="text-sm text-gray-600">{booking.contactEmail}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 flex items-center gap-1 mb-1">
                  <Banknote size={16} /> ราคาสุทธิ
                </p>
                <p className="font-bold text-xl text-blue-600">
                  ฿{booking.netPrice.toLocaleString()}
                </p>
                {booking.discountAmount > 0 && (
                  <p className="text-xs text-green-600">
                    ส่วนลด ฿{booking.discountAmount.toLocaleString()}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white border rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-bold mb-4 border-b pb-2">
              รายชื่อผู้เดินทาง
            </h3>
            <div className="space-y-3">
              {booking.attendees.map((attendee: any, idx: number) => (
                <div
                  key={idx}
                  className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-100"
                >
                  <div className="flex flex-col">
                    <span className="font-medium text-gray-800">
                      {attendee.firstName} {attendee.lastName}
                    </span>
                    <span className="text-xs text-gray-500">
                      {attendee.gender === "MALE"
                        ? "ชาย"
                        : attendee.gender === "FEMALE"
                          ? "หญิง"
                          : "อื่นๆ"}{" "}
                      • เกิดวันที่{" "}
                      {new Date(attendee.dateOfBirth).toLocaleDateString(
                        "th-TH",
                      )}
                    </span>
                  </div>
                  {attendee.allergyId && (
                    <span className="text-xs bg-red-50 text-red-600 px-2 py-1 rounded-md border border-red-100">
                      ภูมิแพ้: {attendee.allergyId}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar สำหรับ Timeline */}
        <div className="w-full lg:w-96">
          {/* กรณี PENDING สามารถอัปโหลดสลิปได้ (Day 7 จะเพิ่มปุ่มยกเลิก) */}
          {booking.status === "PENDING" &&
            booking.paymentStatus === "UNPAID" && (
              <div className="mt-6 space-y-3">
                <Link
                  href={`/payment/${booking.id}`}
                  className="block w-full text-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-md transition-colors"
                >
                  ชำระเงิน / อัปโหลดสลิป
                </Link>
                <button
                  onClick={() => setCancelModalOpen(true)}
                  className="block w-full text-center bg-red-50 hover:bg-red-100 text-red-600 font-bold py-3 rounded-xl transition-colors border border-red-200"
                >
                  ยกเลิกการจอง
                </button>
              </div>
            )}

          {/* กรณี PAID แล้ว จะแสดงปุ่มขอ Refund */}
          {booking.status === "CONFIRMED" &&
            booking.paymentStatus === "PAID" && (
              <div className="mt-6 space-y-3">
                <button
                  onClick={() => setIsRefundModalOpen(true)}
                  className="block w-full text-center bg-rose-50 hover:bg-rose-100 text-rose-600 font-black py-4 rounded-2xl transition-all border-2 border-rose-100 shadow-sm shadow-rose-500/5 uppercase tracking-widest text-xs"
                >
                  ขอคืนเงิน (Request Refund)
                </button>
              </div>
            )}

          {/* กรณี Refund Requested */}
          {booking.status === "REFUND_REQUESTED" && (
            <div className="mt-6 bg-rose-50 border-2 border-rose-100 p-6 rounded-[2rem] text-center">
              <AlertCircle className="mx-auto text-rose-500 mb-2" size={24} />
              <p className="text-rose-600 font-black text-sm uppercase tracking-widest leading-tight">อยู่ระหว่างการขอคืนเงิน</p>
              <p className="text-rose-400 text-[10px] font-bold mt-1">เจ้าหน้าที่จะดำเนินการตรวจสอบข้อมูลของท่าน</p>
            </div>
          )}
        </div>
      </div>

      {/* Refund Modal */}
      <RefundModal
        isOpen={isRefundModalOpen}
        onClose={() => setIsRefundModalOpen(false)}
        bookingId={booking.id}
        bookingCode={booking.bookingCode}
        onSuccess={() => {
          setBooking((prev: any) => ({ ...prev, status: "REFUND_REQUESTED" }));
        }}
      />

      {/* Cancel Modal */}
      <CancelConfirmModal
        isOpen={isCancelModalOpen}
        loading={isCanceling}
        onClose={() => setCancelModalOpen(false)}
        onConfirm={handleCancel}
      />
    </div>
  );
}
