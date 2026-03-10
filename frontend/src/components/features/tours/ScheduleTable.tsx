/* eslint-disable @typescript-eslint/no-explicit-any */
// frontend/src/components/features/tours/ScheduleTable.tsx
'use client';

import { useBookingStore } from "@/stores/useBookingStore";
import { useRouter } from 'next/navigation';

export const ScheduleTable = ({ schedules, tourId }: { schedules: any[], tourId: string }) => {
  const initBooking = useBookingStore((state) => state.initBooking);
  const router = useRouter();

  const handleBookNow = (schedule: any) => {
    initBooking(schedule.id, schedule);
    router.push(`/tours/${tourId}/book`); // ไปหน้าจอง
  };

  return (
    <div className="space-y-4">
      {schedules.length > 0 ? (
        schedules.map((s) => (
          <div
            key={s.id}
            className={`p-5 rounded-2xl border-2 transition-all duration-300 ${s.availableSeats > 0
              ? "border-slate-50 bg-slate-50/50 hover:border-teal-500 hover:bg-white hover:shadow-xl hover:shadow-teal-500/10"
              : "border-slate-100 bg-slate-50 opacity-60 grayscale"
              }`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="space-y-1">
                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">วันที่เดินทาง</span>
                <div className="text-slate-900 font-black text-lg">
                  {new Date(s.startDate).toLocaleDateString('th-TH', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </div>
              </div>
              <div className="text-right space-y-1">
                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">ราคา</span>
                <div className="text-teal-600 font-black text-xl leading-none">
                  ฿{s.price.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-tighter mb-1.5">
                  <span className={s.availableSeats < 5 ? "text-rose-500" : "text-slate-500"}>
                    {s.availableSeats > 0 ? `ว่าง ${s.availableSeats} ที่นั่ง` : "ที่นั่งเต็มแล้ว"}
                  </span>
                  <span className="text-slate-400">{s.maxSeats} ที่นั่งทั้งหมด</span>
                </div>
                <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${s.availableSeats < 5 ? "bg-rose-500" : "bg-teal-500"}`}
                    style={{ width: `${(s.availableSeats / s.maxSeats) * 100}%` }}
                  />
                </div>
              </div>

              <button
                disabled={s.availableSeats <= 0}
                onClick={() => handleBookNow(s)}
                className={`px-6 py-3 rounded-xl font-black text-sm transition-all active:scale-95 ${s.availableSeats > 0
                  ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20 hover:bg-teal-500 hover:shadow-teal-500/30"
                  : "bg-slate-200 text-slate-400 cursor-not-allowed"
                  }`}
              >
                {s.availableSeats > 0 ? 'เลือก' : 'เต็ม'}
              </button>
            </div>
          </div>
        ))
      ) : (
        <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
          <p className="text-slate-400 font-bold">ยังไม่มีรอบการเดินทางในขณะนี้</p>
        </div>
      )}
    </div>
  );
};