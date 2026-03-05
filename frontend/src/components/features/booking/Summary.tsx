// frontend/src/components/features/booking/Summary.tsx
import { useState, useEffect } from "react";
import { useBookingStore } from "@/stores/useBookingStore";
import api from "@/lib/api"; // Assuming default axios/fetch setup

export const Step3Summary = () => {
  //เปลี่ยนรูปแบบการวางนิดหน่อย const { selectedScheduleDetails, totalPeople, discount, idempotencyKey, attendees } = useBookingStore(); มาเป็นแบบด้านล่าง
  const {
    selectedScheduleDetails,
    totalPeople,
    discount,
    idempotencyKey,
    attendees,
    contactInfo,//เพิ่มเข้ามาเพื่อใช้ข้อมูลผู้ติดต่อ
    promoCode,//เพิ่มเข้ามาเพื่อใช้โค้ดส่วนลด
    setPromo,//เพิ่มเข้ามาเพื่อใช้โค้ดส่วนลด
  } = useBookingStore();

  const [inputPromo, setInputPromo] = useState('');
  const [promoError, setPromoError] = useState('');
  const [isValidatingPromo, setIsValidatingPromo] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Server-side pricing state
  const [pricing, setPricing] = useState({ subtotal: 0, discount: 0, totalPrice: 0 });
  const [isLoadingPrice, setIsLoadingPrice] = useState(true);

  // ดึงราคาจาก Server ทุกครั้งที่มีการเปลี่ยนจำนวนคนหรือโค้ดส่วนลด
  useEffect(() => {
    const fetchPrice = async () => {
      if (!selectedScheduleDetails?.id) return;
      setIsLoadingPrice(true);
      try {
        const res = await api.post('/bookings/calculate-price', {
          scheduleId: selectedScheduleDetails.id,
          totalPeople,
          promotionCode: promoCode || undefined
        });
        setPricing(res.data);
      } catch (err) {
        console.error('Failed to fetch price from server', err);
      } finally {
        setIsLoadingPrice(false);
      }
    };

    if (selectedScheduleDetails?.id) {
      fetchPrice();
    }
  }, [selectedScheduleDetails?.id, totalPeople, promoCode]);

  const handleValidatePromo = async () => {
    if (!inputPromo.trim() || !selectedScheduleDetails?.id) return;
    setIsValidatingPromo(true);
    setPromoError('');
    try {
      // ให้ Server ตรวจสอบและคำนวณราคาให้ใหม่
      const res = await api.post(`/bookings/calculate-price`, {
        scheduleId: selectedScheduleDetails.id,
        totalPeople,
        promotionCode: inputPromo
      });

      setPromo(inputPromo, res.data.discount);
      setPricing(res.data);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setPromoError(error.response?.data?.message || 'โค้ดส่วนลดไม่ถูกต้องหรือถูกใช้ครบแล้ว');
      setPromo('', 0);
    } finally {
      setIsValidatingPromo(false);
    }
  };

  const handleConfirmBooking = async () => {
    if (!selectedScheduleDetails?.id) return;
    setIsSubmitting(true);
    try {
      const res = await api.post('/bookings', {
        idempotencyKey,
        scheduleId: selectedScheduleDetails.id,
        totalPeople,
        attendees,
        contactName: contactInfo.contactName,
        contactEmail: contactInfo.contactEmail,
        contactPhone: contactInfo.contactPhone,
        specialRequest: contactInfo.specialRequest || undefined,
        promotionCode: promoCode || undefined,
      });
      if (res.status === 201) {
        alert('จองสำเร็จ! กรุณาชำระเงิน');
        // นำทางไปหน้าอัปโหลดสลิป
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      alert(error.response?.data?.message || 'การจองล้มเหลว');
      console.error('Booking failed', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 border rounded-xl bg-white shadow-sm space-y-6">
      <h2 className="text-2xl font-bold border-b pb-4">สรุปการจอง</h2>

      <div className="space-y-4">
        <div className="flex justify-between">
          <span>ราคาผู้ใหญ่ x {totalPeople}</span>
          <span>฿{pricing.subtotal.toLocaleString()}</span>
        </div>

        {/* โค้ดส่วนลด */}
        <div className="pt-4 border-t">
          <label className="block text-sm font-medium mb-2">โค้ดส่วนลด</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={inputPromo}
              onChange={(e) => setInputPromo(e.target.value)}
              placeholder="กรอกโค้ดส่วนลด"
              className="border p-2 rounded-lg flex-1 uppercase"
            />
            <button
              onClick={handleValidatePromo}
              disabled={isValidatingPromo || !inputPromo}
              className="bg-gray-800 text-white px-4 py-2 rounded-lg disabled:opacity-50"
            >
              {isValidatingPromo ? 'กำลังตรวจสอบ...' : 'ใช้โค้ด'}
            </button>
          </div>
          {promoError && <p className="text-red-500 text-sm mt-1">{promoError}</p>}
          {discount > 0 && <p className="text-green-600 text-sm mt-1">ใช้โค้ดสำเร็จ! ได้รับส่วนลด ฿{discount.toLocaleString()}</p>}
        </div>

        <div className="flex justify-between text-green-600 font-medium">
          <span>ส่วนลด</span>
          <span>-฿{discount.toLocaleString()}</span>
        </div>

        <div className="flex justify-between items-center pt-4 border-t">
          <span className="text-lg font-bold">รวมทั้งสิ้น</span>
          <span className="text-3xl font-bold text-blue-600">฿{pricing.totalPrice.toLocaleString()}</span>
        </div>
      </div>

      <div className="bg-blue-50 p-4 rounded-lg">
        <h3 className="font-bold text-blue-800 mb-2">ข้อมูลบัญชีโอนเงิน</h3>
        <p>ธนาคาร: กสิกรไทย (KBank)</p>
        <p>ชื่อบัญชี: บจก. ทัวร์ไทยฮับ</p>
        <p className="text-lg tracking-wider font-mono font-bold mt-1">123-4-56789-0</p>
      </div>

      <button
        onClick={handleConfirmBooking}
        disabled={isSubmitting}
        className="w-full bg-blue-700 hover:bg-blue-800 text-white py-4 rounded-xl font-bold text-lg shadow-md transition-colors disabled:opacity-50"
      >
        {isSubmitting ? 'กำลังประมวลผล...' : 'ยืนยันการจองและดำเนินการต่อ'}
      </button>
    </div>
  );
};