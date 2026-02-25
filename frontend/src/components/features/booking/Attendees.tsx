// frontend/src/components/features/booking/Attendees.tsx
import { useBookingStore } from "@/stores/useBookingStore";
import { useForm } from 'react-hook-form';

export const Step2Attendees = () => {
  const { totalPeople, updateAttendees, setStep } = useBookingStore();
  
  // ใช้ react-hook-form จัดการ Array ของผู้เดินทาง
  const { register, handleSubmit, control } = useForm({
    defaultValues: {
      attendees: Array(totalPeople).fill({ firstName: '', lastName: '', gender: 'MALE', birthDate: '', allergy: '' })
    }
  });

  const onSubmit = (data: any) => {
    updateAttendees(data.attendees);
    setStep(3); // ไปหน้าชำระเงิน
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {Array.from({ length: totalPeople }).map((_, index) => (
        <div key={index} className="border p-4 mb-4 rounded">
          <h3 className="font-bold">ผู้เดินทางคนที่ {index + 1}</h3>
          <div className="grid grid-cols-2 gap-4">
            <input {...register(`attendees.${index}.firstName`)} placeholder="ชื่อจริง" className="border p-2" required />
            <input {...register(`attendees.${index}.lastName`)} placeholder="นามสกุล" className="border p-2" required />
            {/* เพิ่ม Input อื่นๆ ตาม Schema */}
          </div>
        </div>
      ))}
      <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded">ถัดไป</button>
    </form>
  );
};