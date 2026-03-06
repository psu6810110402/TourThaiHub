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
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th>วันที่เดินทาง</th>
            <th>ที่นั่งว่าง</th>
            <th>ราคา</th>
            <th>จัดการ</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {schedules.map((s) => (
            <tr key={s.id}>
              <td>{new Date(s.startDate).toLocaleDateString('th-TH')}</td>
              <td>{s.availableSeats} / {s.maxSeats}</td>
              <td>฿{s.price.toLocaleString()}</td>
              <td>
                <button
                  disabled={s.availableSeats <= 0}
                  onClick={() => handleBookNow(s)}
                  className="bg-blue-600 text-white px-4 py-2 rounded disabled:bg-gray-400"
                >
                  {s.availableSeats > 0 ? 'จองเลย' : 'เต็มแล้ว'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};