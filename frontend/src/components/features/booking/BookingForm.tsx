// frontend/src/components/features/booking/BookingForm.tsx
"use client";

import { useState, useEffect } from "react";
//import { useRouter } from "next/navigation";
//import { v4 as uuidv4 } from "uuid";
import { format } from "date-fns";
import { useBookingStore } from "@/stores/useBookingStore";
import { SeatSelection } from "./SeatSelection";
import { Step2Attendees } from "./Attendees";
import { Step3Summary } from "./Summary";

interface Schedule {
  id: string;
  startDate: string;
  availableSeats: number;
}

interface Tour {
  id: string;
  name: string;
  schedules: Schedule[];
}

export default function BookingForm({ tour }: { tour: Tour }) {
  const { step, initBooking, scheduleId, selectedScheduleDetails, updateBookingData, reset } = useBookingStore();

  useEffect(() => {
    // กำหนดค่าเริ่มต้นเป็น Schedule แรกถ้ายังไม่ได้เลือก
    if (!scheduleId && tour.schedules?.length > 0) {
      initBooking(tour.schedules[0].id, tour.schedules[0]);
    }
  }, [tour.schedules, scheduleId, initBooking]);

  // Clean up store on unmount
  useEffect(() => {
    return () => reset();
  }, [reset]);

  const handleScheduleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    const details = tour.schedules?.find(s => s.id === selectedId);
    if (details) {
      updateBookingData({ scheduleId: selectedId, selectedScheduleDetails: details });
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-xl shadow-lg border border-gray-100">
      <div className="mb-8 border-b pb-6">
        <h2 className="text-3xl font-bold text-gray-800">จองแพ็กเกจ: {tour.name}</h2>
        <p className="text-gray-500 mt-2">กรุณากรอกข้อมูลเพื่อดำเนินการจองให้เสร็จสิ้น</p>
      </div>

      {/* Step Indicators */}
      <div className="flex justify-between items-center mb-10 px-4">
        {[
          { num: 1, label: "เลือกรอบและจำนวนคน" },
          { num: 2, label: "ข้อมูลผู้เดินทาง" },
          { num: 3, label: "สรุปและชำระเงิน" }
        ].map((s) => (
          <div key={s.num} className="flex flex-col items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg mb-2 transition-colors ${step >= s.num ? "bg-blue-600 text-white shadow-md" : "bg-gray-200 text-gray-500"}`}>
              {s.num}
            </div>
            <span className={`text-sm font-medium ${step >= s.num ? "text-blue-700" : "text-gray-400"}`}>
              {s.label}
            </span>
          </div>
        ))}
        {/* Progress bar line connecting them (Optional aesthetic improvement) */}
        <div className="absolute top-[146px] left-1/4 right-1/4 h-1 bg-gray-200 -z-10 hidden md:block">
          <div className="h-full bg-blue-600 transition-all duration-300" style={{ width: `${(step - 1) * 50}%` }}></div>
        </div>
      </div>

      {/* Step 1: Schedule & Pax */}
      {step === 1 && (
        <div className="space-y-6">
          <div className="p-4 border rounded-xl bg-gray-50">
            <h3 className="font-bold mb-4 text-lg">เลือกรอบการเดินทาง</h3>
            <select
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              onChange={handleScheduleChange}
              value={scheduleId || ""}
            >
              {tour.schedules?.map((sch: Schedule) => (
                <option key={sch.id} value={sch.id}>
                  {format(new Date(sch.startDate), "dd MMMM yyyy")} (ว่าง {sch.availableSeats} ที่นั่ง)
                </option>
              ))}
            </select>
          </div>

          <SeatSelection />
        </div>
      )}

      {/* Step 2: Info & Contact */}
      {step === 2 && <Step2Attendees />}

      {/* Step 3: Summary */}
      {step === 3 && <Step3Summary />}
    </div>
  );
}
