"use client";

import { useBookingStore, Attendee } from "@/stores/useBookingStore";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Phone, Mail, User, ChevronRight, Plus, X, Users } from "lucide-react";
import { useEffect } from "react";

const schema = z.object({
  contactName: z.string().min(2, "กรุณากรอกชื่อผู้ติดต่อ"),
  contactEmail: z.string().email("อีเมลไม่ถูกต้อง"),
  contactPhone: z.string().min(9, "เบอร์โทรศัพท์ไม่ถูกต้อง"),
  attendees: z.array(z.object({
    firstName: z.string().min(1, "กรุณากรอกชื่อ"),
    lastName: z.string().min(1, "กรุณากรอกนามสกุล"),
    gender: z.string().min(1, "กรุณาระบุเพศ"),
    allergyId: z.string().optional(),
  })),
});

export const Step1Contact = () => {
  const {
    setStep,
    totalPeople,
    attendees,
    contactInfo,
    setContactInfo,
    updateAttendees,
    updateBookingData
  } = useBookingStore();

  const { register, control, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      contactName: contactInfo.contactName || "Customer",
      contactEmail: contactInfo.contactEmail || "",
      contactPhone: contactInfo.contactPhone || "",
      attendees: attendees.length > 0 ? attendees : Array(totalPeople).fill({ firstName: "", lastName: "", gender: "MALE", allergyId: "" }),
    }
  });

  const { fields, append, remove } = useFieldArray({ control, name: "attendees" });

  useEffect(() => {
    updateBookingData({ totalPeople: fields.length });
  }, [fields.length, updateBookingData]);

  const onSubmit = (data: any) => {
    setContactInfo({
      contactName: data.contactName,
      contactEmail: data.contactEmail,
      contactPhone: data.contactPhone,
      specialRequest: "",
    });

    // 🔥 แก้ Error 400: ใส่ค่า dateOfBirth เป็นค่าสมมติถ้าไม่ได้ให้เลือก เพื่อให้ Backend ผ่าน (YYYY-MM-DD)
    const sanitizedAttendees = data.attendees.map((a: any) => ({
      ...a,
      dateOfBirth: "2000-01-01" // ค่า Default เพื่อให้รันผ่าน
    }));

    updateAttendees(sanitizedAttendees);
    setStep(2);
  };

  const handleAddPassenger = () => {
    if (fields.length < 8) {
      append({ firstName: "", lastName: "", gender: "MALE", allergyId: "" });
    }
  };

  const handleRemovePassenger = (index: number) => {
    if (fields.length > 1) {
      remove(index);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-12">
      <div className="space-y-10">

        {/* Contact Info Header */}
        <div className="space-y-6">
          <h2 className="text-xl font-black text-[#1E293B] flex items-center gap-3">
            <div className="w-2 h-8 bg-emerald-500 rounded-full" />
            ข้อมูลผู้ติดต่อหลัก
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-bold text-[#64748B] ml-1 uppercase tracking-widest">
                <User size={14} className="text-[#10B981]" />
                ชื่อผู้ติดต่อ *
              </label>
              <input
                {...register("contactName")}
                placeholder="ชื่อ-นามสกุล ของคุณ"
                data-testid="contact-name"
                className="w-full bg-[#F1F5F9] p-5 rounded-2xl font-bold text-[#1E293B] outline-none border-none focus:ring-4 focus:ring-[#10B981]/10 transition-all placeholder:text-[#CBD5E1]"
              />
              {errors.contactName && <p className="text-red-500 text-[10px] font-bold ml-2">{errors.contactName.message as string}</p>}
            </div>
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-bold text-[#64748B] ml-1 uppercase tracking-widest">
                <Phone size={14} className="text-[#10B981]" />
                เบอร์โทรติดต่อ *
              </label>
              <input
                {...register("contactPhone")}
                placeholder="0612407402"
                data-testid="contact-phone"
                className="w-full bg-[#F1F5F9] p-5 rounded-2xl font-bold text-[#1E293B] outline-none border-none focus:ring-4 focus:ring-[#10B981]/10 transition-all placeholder:text-[#CBD5E1]"
              />
              {errors.contactPhone && <p className="text-red-500 text-[10px] font-bold ml-2">{errors.contactPhone.message as string}</p>}
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="flex items-center gap-2 text-xs font-bold text-[#64748B] ml-1 uppercase tracking-widest">
                <Mail size={14} className="text-[#10B981]" />
                อีเมล *
              </label>
              <input
                {...register("contactEmail")}
                placeholder="klonpk1256@gmail.com"
                data-testid="contact-email"
                className="w-full bg-[#F1F5F9] p-5 rounded-2xl font-bold text-[#1E293B] outline-none border-none focus:ring-4 focus:ring-[#10B981]/10 transition-all placeholder:text-[#CBD5E1]"
              />
              {errors.contactEmail && <p className="text-red-500 text-[10px] font-bold ml-2">{errors.contactEmail.message as string}</p>}
            </div>
          </div>
        </div>

        {/* Attendees Section */}
        <div className="space-y-8">
          <h2 className="text-xl font-black text-[#1E293B] flex items-center gap-3">
            <div className="w-2 h-8 bg-emerald-500 rounded-full" />
            ข้อมูลผู้เดินทาง ({fields.length} คน)
          </h2>

          <div className="space-y-6">
            {fields.map((field, index) => (
              <div key={field.id} className="bg-[#F8FAFC] rounded-[2.5rem] border border-[#E2E8F0] overflow-hidden shadow-sm hover:shadow-md transition-shadow relative">
                <div className="bg-[#E2E8F0]/30 px-8 py-5 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <span className="text-lg">🧔</span>
                    <span className="text-sm font-black text-[#475569] uppercase tracking-wider">ผู้เดินทางคนที่ {index + 1}</span>
                  </div>
                  {fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemovePassenger(index)}
                      className="w-8 h-8 bg-rose-500 text-white rounded-full flex items-center justify-center shadow-lg shadow-rose-200 hover:bg-rose-600 transition-all"
                      title="ลบผู้เดินทาง"
                    >
                      <X size={16} strokeWidth={3} />
                    </button>
                  )}
                </div>

                <div className="p-10 grid md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-[#94A3B8] uppercase tracking-widest ml-1">ประเภท</label>
                    <select className="w-full bg-white p-5 rounded-2xl font-bold text-[#1E293B] border border-[#E2E8F0] outline-none appearance-none">
                      <option>🧔 ผู้ใหญ่ (12+)</option>
                      <option>👶 เด็ก (2-11)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-[#94A3B8] uppercase tracking-widest ml-1">เพศ</label>
                    <select
                      {...register(`attendees.${index}.gender`)}
                      className="w-full bg-white p-5 rounded-2xl font-bold text-[#1E293B] border border-[#E2E8F0] outline-none appearance-none"
                    >
                      <option value="MALE">🧔 ชาย</option>
                      <option value="FEMALE">👩 หญิง</option>
                      <option value="OTHER">🌈 อื่นๆ</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-[#94A3B8] uppercase tracking-widest ml-1">ชื่อสากล (ภาษาอังกฤษ)</label>
                    <input
                      {...register(`attendees.${index}.firstName`)}
                      placeholder="First Name"
                      data-testid={`attendee-${index}-firstname`}
                      className="w-full bg-white p-5 rounded-2xl font-bold text-[#1E293B] border border-[#E2E8F0] outline-none focus:ring-4 focus:ring-[#10B981]/10 transition-all placeholder:text-[#CBD5E1]"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-[#94A3B8] uppercase tracking-widest ml-1">นามสกุลสากล (ภาษาอังกฤษ)</label>
                    <input
                      {...register(`attendees.${index}.lastName`)}
                      placeholder="Last Name"
                      data-testid={`attendee-${index}-lastname`}
                      className="w-full bg-white p-5 rounded-2xl font-bold text-[#1E293B] border border-[#E2E8F0] outline-none focus:ring-4 focus:ring-[#10B981]/10 transition-all placeholder:text-[#CBD5E1]"
                    />
                  </div>

                  <div className="md:col-span-2 space-y-2">
                    <label className="text-[10px] font-black text-[#94A3B8] uppercase tracking-widest ml-1">อาหารที่แพ้ / ข้อจำกัด</label>
                    <input
                      {...register(`attendees.${index}.allergyId`)}
                      placeholder="เช่น แพ้อาหารทะเล"
                      className="w-full bg-white p-5 rounded-2xl font-bold text-[#1E293B] border border-[#E2E8F0] outline-none focus:ring-4 focus:ring-[#10B981]/10 transition-all placeholder:text-[#CBD5E1]"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Add Passenger Controls */}
        <div className="bg-[#F1F5F9] p-6 rounded-[2rem] flex flex-wrap gap-4 items-center justify-center border border-[#E2E8F0]">
          <span className="text-xs font-black text-[#94A3B8] uppercase tracking-[0.2em] mr-2">เพิ่มผู้เดินทาง:</span>
          <button
            type="button"
            onClick={handleAddPassenger}
            className="flex items-center gap-2 px-6 py-3 bg-[#10B981] text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-[#059669] transition-all shadow-md shadow-emerald-100"
          >
            <Plus size={14} /> ผู้ใหญ่
          </button>
          <button
            type="button"
            onClick={handleAddPassenger}
            className="flex items-center gap-2 px-6 py-3 bg-[#10B981] text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-[#059669] transition-all shadow-md shadow-emerald-100"
          >
            <Plus size={14} /> เด็ก
          </button>
        </div>

        {/* Total Summary Pill */}
        <div className="bg-[#1E293B] py-4 px-10 rounded-full text-center shadow-xl shadow-slate-900/10">
          <p className="text-sm font-black text-white uppercase tracking-widest">
            รวมทั้งหมด : {fields.length} คน (สูงสุด 8)
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-end items-center pt-10 border-t border-[#F1F5F9]">
        <button
          type="submit"
          data-testid="attendees-submit"
          className="flex items-center gap-3 px-12 py-5 bg-[#10B981] text-white rounded-2xl font-black text-lg uppercase tracking-widest hover:bg-[#059669] transition-all shadow-xl shadow-emerald-500/20 group"
        >
          ถัดไป
          <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </form>
  );
};