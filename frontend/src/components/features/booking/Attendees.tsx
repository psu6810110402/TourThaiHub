/* eslint-disable @typescript-eslint/no-explicit-any */
// frontend/src/components/features/booking/Attendees.tsx
import { useBookingStore } from "@/stores/useBookingStore";
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';// use zod to validate form
import * as z from 'zod';

const attendeeSchema = z.object({
  firstName: z.string().min(1, 'กรุณากรอกชื่อจริง'),
  lastName: z.string().min(1, 'กรุณากรอกนามสกุล'),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER'], { required_error: 'กรุณาเลือกเพศ' }),
  dateOfBirth: z.string().min(1, 'กรุณาเลือกวันเกิด'),
  allergyId: z.string().optional(),
});

const formSchema = z.object({
  attendees: z.array(attendeeSchema).min(1),
  contactName: z.string().min(1, 'กรุณากรอกชื่อผู้ติดต่อ'),
  contactEmail: z.string().email('รูปแบบอีเมลไม่ถูกต้อง'),
  contactPhone: z.string().min(9, 'เบอร์โทรศัพท์ต้องมีอย่างน้อย 9 รหัส'),
  specialRequest: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export const Step2Attendees = () => {
  const { totalPeople, updateAttendees, setContactInfo, setStep } = useBookingStore();

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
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
          <div>
            <input {...register('contactName')} placeholder="ชื่อ-นามสกุล ผู้ติดต่อ" className="border p-3 rounded-lg w-full" />
            {errors.contactName && <p className="text-red-500 text-sm mt-1">{errors.contactName.message}</p>}
          </div>
          <div>
            <input {...register('contactEmail')} type="email" placeholder="อีเมล" className="border p-3 rounded-lg w-full" />
            {errors.contactEmail && <p className="text-red-500 text-sm mt-1">{errors.contactEmail.message}</p>}
          </div>
          <div>
            <input {...register('contactPhone')} type="tel" placeholder="เบอร์โทรศัพท์" className="border p-3 rounded-lg w-full" />
            {errors.contactPhone && <p className="text-red-500 text-sm mt-1">{errors.contactPhone.message}</p>}
          </div>
          <div>
            <input {...register('specialRequest')} placeholder="คำขอพิเศษ (ถ้ามี)" className="border p-3 rounded-lg w-full" />
          </div>
        </div>
      </div>

      {/* ข้อมูลผู้เดินทาง */}
      <h3 className="text-xl font-bold mb-4 pb-2">ข้อมูลผู้เดินทาง</h3>
      {Array.from({ length: totalPeople }).map((_, index) => (
        <div key={index} className="border p-6 rounded-xl shadow-sm mb-4 bg-white">
          <h4 className="font-semibold mb-3 text-blue-800">ผู้เดินทางคนที่ {index + 1}</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <input {...register(`attendees.${index}.firstName`)} placeholder="ชื่อจริง" className="border p-3 rounded-lg w-full" />
              {errors.attendees?.[index]?.firstName && <p className="text-red-500 text-sm mt-1">{errors.attendees[index].firstName.message}</p>}
            </div>
            <div>
              <input {...register(`attendees.${index}.lastName`)} placeholder="นามสกุล" className="border p-3 rounded-lg w-full" />
              {errors.attendees?.[index]?.lastName && <p className="text-red-500 text-sm mt-1">{errors.attendees[index].lastName.message}</p>}
            </div>
            <div>
              <select {...register(`attendees.${index}.gender`)} className="border p-3 rounded-lg w-full">
                <option value="MALE">ชาย (Male)</option>
                <option value="FEMALE">หญิง (Female)</option>
                <option value="OTHER">อื่นๆ (Other)</option>
              </select>
            </div>
            <div className="flex flex-col">
              <input {...register(`attendees.${index}.dateOfBirth`)} type="date" className="border p-3 rounded-lg w-full" />
              {errors.attendees?.[index]?.dateOfBirth && <p className="text-red-500 text-sm mt-1">{errors.attendees[index].dateOfBirth.message}</p>}
            </div>
            <div className="md:col-span-2">
              <input {...register(`attendees.${index}.allergyId`)} placeholder="ภูมิแพ้ / อาหารที่แพ้ (เว้นว่างถ้าไม่มี)" className="border p-3 rounded-lg w-full" />
            </div>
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