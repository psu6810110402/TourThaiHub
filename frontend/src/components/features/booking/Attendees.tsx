// frontend/src/components/features/booking/Attendees.tsx
import { useBookingStore } from "@/stores/useBookingStore";
import { useForm } from 'react-hook-form';

export const Step2Attendees = () => {
  const { totalPeople, updateAttendees, setContactInfo, setStep } = useBookingStore();

  const { register, handleSubmit } = useForm({
    defaultValues: {
      attendees: Array(totalPeople).fill({ firstName: '', lastName: '', gender: 'MALE', dateOfBirth: '', allergyId: '' }),
      contactName: '',
      contactEmail: '',
      contactPhone: '',
      specialRequest: '',
    }
  });

  const onSubmit = (data: any) => {
    updateAttendees(data.attendees);
    setContactInfo({
      contactName: data.contactName,
      contactEmail: data.contactEmail,
      contactPhone: data.contactPhone,
      specialRequest: data.specialRequest,
    });
    setStep(3); // ไปหน้าชำระเงิน
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* ข้อมูลผู้ติดต่อ */}
      <div className="border p-6 rounded-xl bg-gray-50">
        <h3 className="text-xl font-bold mb-4 border-b pb-2">ข้อมูลผู้ติดต่อหลัก</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input {...register('contactName')} placeholder="ชื่อ-นามสกุล ผู้ติดต่อ" className="border p-3 rounded-lg w-full" required />
          <input {...register('contactEmail')} type="email" placeholder="อีเมล" className="border p-3 rounded-lg w-full" required />
          <input {...register('contactPhone')} type="tel" placeholder="เบอร์โทรศัพท์" className="border p-3 rounded-lg w-full" required />
          <input {...register('specialRequest')} placeholder="คำขอพิเศษ (ถ้ามี)" className="border p-3 rounded-lg w-full" />
        </div>
      </div>

      {/* ข้อมูลผู้เดินทาง */}
      <h3 className="text-xl font-bold mb-4 pb-2">ข้อมูลผู้เดินทาง</h3>
      {Array.from({ length: totalPeople }).map((_, index) => (
        <div key={index} className="border p-6 rounded-xl shadow-sm mb-4 bg-white">
          <h4 className="font-semibold mb-3 text-blue-800">ผู้เดินทางคนที่ {index + 1}</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input {...register(`attendees.${index}.firstName`)} placeholder="ชื่อจริง" className="border p-3 rounded-lg w-full" required />
            <input {...register(`attendees.${index}.lastName`)} placeholder="นามสกุล" className="border p-3 rounded-lg w-full" required />
            <select {...register(`attendees.${index}.gender`)} className="border p-3 rounded-lg w-full" required>
              <option value="MALE">ชาย (Male)</option>
              <option value="FEMALE">หญิง (Female)</option>
              <option value="OTHER">อื่นๆ (Other)</option>
            </select>
            <div className="flex flex-col">
              <label className="text-sm text-gray-500 mb-1">วัน/เดือน/ปีเกิด</label>
              <input {...register(`attendees.${index}.dateOfBirth`)} type="date" className="border p-3 rounded-lg w-full" required />
            </div>
            <input {...register(`attendees.${index}.allergyId`)} placeholder="ภูมิแพ้ / อาหารที่แพ้ (เว้นว่างถ้าไม่มี)" className="border p-3 rounded-lg w-full md:col-span-2" />
          </div>
        </div>
      ))}

      <div className="flex justify-between pt-4">
        <button type="button" onClick={() => setStep(1)} className="px-6 py-3 rounded-lg text-gray-600 bg-gray-100 hover:bg-gray-200 font-semibold">
          ย้อนกลับ
        </button>
        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-bold shadow-md transition-colors">
          ถัดไป (ชำระเงิน)
        </button>
      </div>
    </form>
  );
};