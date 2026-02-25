// frontend/src/components/features/booking/SeatSelection.tsx
'use client'; // อย่าลืมใส่ถ้าใช้ใน Next.js App Router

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

  const handleCheckSeats = async (count: number) => {
    if (!selectedScheduleDetails?.id) return;
    
    setIsValidating(true);
    try {
      const res = await api.get(`/schedules/${selectedScheduleDetails.id}/available-seats`);
      const latestSeats = res.data.availableSeats;
      
      if (count > latestSeats) {
        toast.error(`ขออภัย ขณะนี้เหลือที่นั่งเพียง ${latestSeats} ที่เท่านั้น`);
      } else {
        updateBookingData({ totalPeople: count });
      }
    } catch (error) {
      toast.error("ไม่สามารถตรวจสอบที่นั่งได้ในขณะนี้");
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
        onChange={(e) => handleCheckSeats(parseInt(e.target.value))}
        className="border p-2 rounded w-full"
      />
      <button 
        disabled={isValidating}
        onClick={() => setStep(2)}
        className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg disabled:bg-gray-400"
      >
        {isValidating ? "กำลังตรวจสอบ..." : "ถัดไป"}
      </button>
    </div>
  );
};