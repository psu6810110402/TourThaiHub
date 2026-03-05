// frontend/src/components/features/booking/SeatSelection.tsx
'use client';

import api from "@/lib/api";
import { useBookingStore } from "@/stores/useBookingStore";
import { useState } from "react";
import { toast } from "react-hot-toast";

export const SeatSelection = () => {
  const [isValidating, setIsValidating] = useState(false);

  const selectedScheduleDetails = useBookingStore((state) => state.selectedScheduleDetails);
  const totalPeople = useBookingStore((state) => state.totalPeople);
  const updateBookingData = useBookingStore((state) => state.updateBookingData);
  const setStep = useBookingStore((state) => state.setStep);

  const idempotencyKey = useBookingStore((state) => state.idempotencyKey);

  const handleLockSeats = async () => {
    if (!selectedScheduleDetails?.id || !idempotencyKey) {
      toast.error("ข้อมูลการจองไม่ถูกต้อง");
      return;
    }

    setIsValidating(true);
    try {
      // ทำ Atomic Seat Lock ล็อกที่นั่งชั่วคราวตามเวลาที่กำหนดในเซิร์ฟเวอร์
      const res = await api.post(`/schedules/${selectedScheduleDetails.id}/lock-seats`, {
        seats: totalPeople,
        idempotencyKey
      });

      if (res.status === 200 || res.status === 201) {
        setStep(2);
      }
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      const message = err.response?.data?.message || "ไม่สามารถจองที่นั่งได้ในขณะนี้ อาจจะเต็มแล้วหรือมีผู้กำลังทำรายการ";
      toast.error(message);
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="p-4 border rounded-xl">
      <h3 className="font-bold mb-4">ระบุจำนวนผู้เดินทาง</h3>
      <input
        type="number"
        min="1"
        value={totalPeople}
        onChange={(e) => updateBookingData({ totalPeople: parseInt(e.target.value) || 1 })}
        className="border p-2 rounded w-full"
      />
      <button
        disabled={isValidating}
        onClick={handleLockSeats}
        className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg disabled:bg-gray-400"
      >
        {isValidating ? "กำลังล็อกที่นั่ง..." : "ถัดไป"}
      </button>
    </div>
  );
};