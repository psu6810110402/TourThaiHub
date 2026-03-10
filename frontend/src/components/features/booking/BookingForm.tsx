// frontend/src/components/features/booking/BookingForm.tsx
"use client";

import { useEffect } from "react";
import { useBookingStore } from "@/stores/useBookingStore";
import { Step1Contact } from "./Attendees";
import { Step2TourSelection } from "./SeatSelection";
import { Step3Payment } from "./Payment";
import { Step4Confirmation } from "./Confirmation";
import { Check, ChevronRight } from "lucide-react";

interface Tour {
  id: string;
  name: string;
  schedules: any[];
}

export default function BookingForm({ tour }: { tour: Tour }) {
  const { step, setStep, scheduleId, initBooking, reset } = useBookingStore();

  useEffect(() => {
    if (!scheduleId && tour.schedules?.length > 0) {
      const firstSch = tour.schedules[0];
      initBooking(firstSch.id, {
        id: firstSch.id,
        startDate: firstSch.startDate,
        price: firstSch.price || 0,
        maxSeats: firstSch.maxSeats || 20,
        availableSeats: firstSch.availableSeats ?? (firstSch.maxSeats - (firstSch.bookedSeats || 0))
      });
    }
  }, [tour.schedules, scheduleId, initBooking]);

  useEffect(() => {
    return () => reset();
  }, [reset]);

  const steps = [
    { num: 1, label: "ที่อยู่" },
    { num: 2, label: "รายละเอียด" },
    { num: 3, label: "ชำระเงิน" },
    { num: 4, label: "ยืนยัน" }
  ];

  return (
    <div className="min-h-screen bg-[#F9FAFB] py-12 px-4 selection:bg-emerald-100 italic-none">
      <div className="max-w-[850px] mx-auto space-y-8">

        {/* Page Title */}
        <h1 className="text-2xl font-black text-[#1E293B] text-center mb-8">การยืนยัน</h1>

        {/* Premium Progress Bar - Now Clickable */}
        <div className="bg-white rounded-2xl p-3 shadow-xl shadow-slate-200/50 flex items-center justify-between border border-slate-50 max-w-[650px] mx-auto">
          {steps.map((s, idx) => (
            <div key={s.num} className="flex-1 flex items-center justify-center">
              <button
                onClick={() => setStep(s.num)}
                className="flex items-center gap-3 group outline-none"
              >
                <div className={`
                  w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-500
                  ${step > s.num ? 'bg-[#10B981] text-white shadow-lg shadow-emerald-500/20' :
                    step === s.num ? 'bg-[#1E293B] text-white shadow-lg shadow-slate-900/20' : 'bg-[#E2E8F0] text-[#94A3B8]'}
                  group-hover:scale-105 active:scale-95
                `}>
                  {step > s.num ? <Check size={18} /> : s.num}
                </div>
                <span className={`text-xs font-bold hidden sm:block ${step === s.num ? 'text-[#1E293B]' : 'text-[#94A3B8]'}`}>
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
        <div className="bg-white rounded-[3rem] p-12 shadow-2xl shadow-slate-200/30 border border-slate-50 min-h-[600px] flex flex-col justify-between overflow-visible">
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 flex-1">
            {step === 1 && <Step1Contact />}
            {step === 2 && <Step2TourSelection tour={tour} />}
            {step === 3 && <Step3Payment />}
            {step === 4 && <Step4Confirmation tour={tour} />}
          </div>
        </div>

        {/* Footer Text */}
        <p className="text-center text-[#94A3B8] text-[10px] font-bold uppercase tracking-[0.3em]">
          TOUR THAI HUB · PREMIUM BOOKING SYSTEM
        </p>
      </div>
    </div>
  );
}
