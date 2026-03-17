// frontend/src/components/features/booking/BookingForm.tsx
"use client";

import { useEffect } from "react";
import { useBookingStore } from "@/stores/useBookingStore";
import { useAuthStore } from "@/stores/authStore";
import { Step1Contact } from "./Attendees";
import { Step2TourSelection } from "./SeatSelection";
import { Step3Confirmation } from "./Confirmation"; // Merged Payment & Confirmation
import { Check, ChevronRight, LogIn } from "lucide-react";
import Link from "next/link";

interface Tour {
  id: string;
  name: string;
  schedules: any[];
}

export default function BookingForm({ tour }: { tour: Tour }) {
  const { step, setStep, scheduleId, initBooking, reset } = useBookingStore();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (!scheduleId && tour?.schedules?.length > 0) {
      const firstSch = tour.schedules[0];
      initBooking(firstSch.id, {
        id: firstSch.id,
        startDate: firstSch.startDate,
        price: firstSch.price || 0,
        maxSeats: firstSch.maxSeats || 20,
        availableSeats:
          firstSch.availableSeats ??
          firstSch.maxSeats - (firstSch.bookedSeats || 0),
      });
    }
  }, [tour?.schedules, scheduleId, initBooking]);

  useEffect(() => {
    return () => reset();
  }, [reset]);

  // ── Login Gate ──
  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl p-12 shadow-xl text-center max-w-md w-full border border-slate-100">
          <div className="w-20 h-20 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <LogIn className="w-10 h-10 text-teal-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-3">
            กรุณาเข้าสู่ระบบก่อนจอง
          </h2>
          <p className="text-slate-500 mb-8">
            คุณต้องเข้าสู่ระบบก่อนจึงจะสามารถจองทัวร์ได้
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-8 py-3 bg-teal-600 text-white font-bold rounded-xl hover:bg-teal-700 transition-all shadow-lg shadow-teal-600/20"
          >
            <LogIn className="w-5 h-5" />
            เข้าสู่ระบบ
          </Link>
          <p className="text-xs text-slate-400 mt-4">
            ยังไม่มีบัญชี?{" "}
            <Link
              href="/register"
              className="text-teal-600 font-bold hover:underline"
            >
              สมัครเลย
            </Link>
          </p>
        </div>
      </div>
    );
  }


  const steps = [
    { num: 1, label: "ข้อมูลติดต่อ" },
    { num: 2, label: "รายละเอียด" },
    { num: 3, label: "ชำระเงิน & ยืนยัน" },
  ];

  return (
    <div className="min-h-screen bg-[#F9FAFB] py-12 px-4 selection:bg-emerald-100 italic-none">
      <div className="max-w-[850px] mx-auto space-y-8">
        {/* Page Title */}
        <h1 className="text-2xl font-black text-[#1E293B] text-center mb-8">
          การยืนยัน
        </h1>

        {/* Premium Progress Bar - Now Clickable */}
        <div className="bg-white rounded-2xl p-3 shadow-xl shadow-slate-200/50 flex items-center justify-between border border-slate-50 max-w-[650px] mx-auto">
          {steps.map((s, idx) => (
            <div
              key={s.num}
              className="flex-1 flex items-center justify-center"
            >
              <button
                onClick={() => setStep(s.num)}
                className="flex items-center gap-3 group outline-none"
              >
                <div
                  className={`
                  w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-500
                  ${
                    step > s.num
                      ? "bg-[#10B981] text-white shadow-lg shadow-emerald-500/20"
                      : step === s.num
                        ? "bg-[#1E293B] text-white shadow-lg shadow-slate-900/20"
                        : "bg-[#E2E8F0] text-[#94A3B8]"
                  }
                  group-hover:scale-105 active:scale-95
                `}
                >
                  {step > s.num ? <Check size={18} /> : s.num}
                </div>
                <span
                  className={`text-xs font-bold hidden sm:block ${step === s.num ? "text-[#1E293B]" : "text-[#94A3B8]"}`}
                >
                  {s.label}
                </span>
                {idx < steps.length - 1 && (
                  <div className="flex items-center gap-1 mx-2 opacity-50">
                    <ChevronRight size={14} className="text-[#10B981]" />
                    <ChevronRight size={14} className="text-[#10B981] -ml-2" />
                  </div>
                )}
              </button>
            </div>
          ))}
        </div>

        {/* Modern Form Container */}
        <div className="bg-white rounded-3xl md:rounded-[3rem] p-6 md:p-12 shadow-2xl shadow-slate-200/30 border border-slate-50 min-h-[600px] flex flex-col justify-between overflow-visible">
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 flex-1">
            {step === 1 && <Step1Contact />}
            {step === 2 && <Step2TourSelection tour={tour} />}
            {step === 3 && <Step3Confirmation tour={tour} />}
          </div>
        </div>

        {/* Footer Text */}
        <p className="text-center text-[#94A3B8] text-[10px] font-bold uppercase tracking-[0.3em]">
          TOUR THAI HUB · ระบบจองทัวร์พรีเมียม
        </p>
      </div>
    </div>
  );
}
