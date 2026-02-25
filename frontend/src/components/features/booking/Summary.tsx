// frontend/src/components/features/booking/Summary.tsx
import { useBookingStore } from "@/stores/useBookingStore";

export const Step3Summary = () => {
  const { selectedScheduleDetails, totalPeople, discount, idempotencyKey, attendees } = useBookingStore();

  const totalPrice = (selectedScheduleDetails.price * totalPeople) - discount;

  const handleConfirmBooking = async () => {
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-Idempotency-Key': idempotencyKey || '' // ส่งคีย์ป้องกันการจองซ้ำ
        },
        body: JSON.stringify({
          scheduleId: selectedScheduleDetails.id,
          totalPeople,
          attendees,
          // ข้อมูลอื่นๆ...
        })
      });
      if (res.ok) alert('จองสำเร็จ!');
    } catch (err) {
      console.error('Booking failed', err);
    }
  };

  return (
    <div className="p-6 border rounded-lg">
      <h2 className="text-xl font-bold mb-4">สรุปการจอง</h2>
      <p>ราคาต่อท่าน: ฿{selectedScheduleDetails.price.toLocaleString()}</p>
      <p>จำนวน: {totalPeople} ท่าน</p>
      {discount > 0 && <p className="text-green-600">ส่วนลด: -฿{discount.toLocaleString()}</p>}
      <hr className="my-2" />
      <p className="text-2xl font-bold text-blue-600">รวมทั้งสิ้น: ฿{totalPrice.toLocaleString()}</p>
      
      <button onClick={handleConfirmBooking} className="w-full mt-4 bg-blue-700 text-white py-3 rounded-lg font-bold">
        ยืนยันการจองและชำระเงิน
      </button>
    </div>
  );
};