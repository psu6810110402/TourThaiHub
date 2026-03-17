"use client";

import { useBookingStore, RawContact, RawAttendee } from "@/stores/useBookingStore";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Phone, Mail, User, ChevronRight, Plus, X } from "lucide-react";
import { useEffect } from "react";

const schema = z.object({
  contact: z.object({
    title: z.string().min(1, "กรุณาเลือกคำนำหน้า"),
    thFirst: z.string().min(1, "กรุณากรอกชื่อ (ภาษาไทย)"),
    thLast: z.string().min(1, "กรุณากรอกนามสกุล (ภาษาไทย)"),
    enFirst: z.string().min(1, "กรุณากรอกชื่อ (ภาษาอังกฤษ)"),
    enLast: z.string().min(1, "กรุณากรอกนามสกุล (ภาษาอังกฤษ)"),
    email: z.string().email("อีเมลไม่ถูกต้อง"),
    phone: z.string().min(9, "เบอร์โทรศัพท์ไม่ถูกต้อง"),
  }),
  attendees: z.array(z.object({
    type: z.string().min(1, "กรุณาเลือกประเภท"),
    title: z.string().min(1, "กรุณาเลือกคำนำหน้า"),
    thFirst: z.string().min(1, "กรุณากรอกชื่อ (ภาษาไทย)"),
    thLast: z.string().min(1, "กรุณากรอกนามสกุล (ภาษาไทย)"),
    enFirst: z.string().min(1, "กรุณากรอกชื่อ (ภาษาอังกฤษ)"),
    enLast: z.string().min(1, "กรุณากรอกนามสกุล (ภาษาอังกฤษ)"),
    gender: z.string().min(1, "กรุณาระบุเพศ"),
    allergyId: z.string().optional(),
  })),
});

type FormValues = z.infer<typeof schema>;

export const Step1Contact = () => {
  const {
    setStep,
    totalPeople,
    rawContact,
    rawAttendees,
    setContactInfo,
    updateAttendees,
    updateBookingData,
    setRawForm,
  } = useBookingStore();

  const { register, control, handleSubmit, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      contact: rawContact || {
        title: "",
        thFirst: "",
        thLast: "",
        enFirst: "",
        enLast: "",
        email: "",
        phone: "",
      },
      attendees: rawAttendees && rawAttendees.length > 0
        ? rawAttendees
        : Array(totalPeople).fill({ 
            type: "ADULT", title: "", thFirst: "", thLast: "", 
            enFirst: "", enLast: "", gender: "MALE", allergyId: "" 
          }),
    }
  });

  const { fields, append, remove } = useFieldArray({ control, name: "attendees" });

  useEffect(() => {
    updateBookingData({ totalPeople: fields.length });
  }, [fields.length, updateBookingData]);

  const onSubmit = (data: FormValues) => {
    // 1. Save raw form data for persistence when navigating back
    setRawForm(data.contact, data.attendees);

    // 2. Serialize contact info for the existing backend schema
    const serializedContactName = `${data.contact.title} ${data.contact.thFirst} ${data.contact.thLast} (${data.contact.enFirst} ${data.contact.enLast})`;
    
    setContactInfo({
      contactName: serializedContactName,
      contactEmail: data.contact.email,
      contactPhone: data.contact.phone,
      specialRequest: "",
    });

    // 3. Serialize attendees for the backend schema
    const sanitizedAttendees = data.attendees.map((a) => {
      const typeLabel = a.type === "INFANT" ? "[เด็กทารก]" : a.type === "CHILD" ? "[เด็ก]" : "";
      return {
        firstName: `${typeLabel} ${a.title} ${a.thFirst} (${a.enFirst})`.trim(),
        lastName: `${a.thLast} (${a.enLast})`,
        gender: a.gender,
        dateOfBirth: "2000-01-01", // Default date for DB constraints
        allergyId: a.allergyId,
      };
    });

    updateAttendees(sanitizedAttendees);
    setStep(2);
  };

  const handleAddPassenger = (type: "ADULT" | "CHILD" | "INFANT") => {
    if (fields.length < 8) {
      append({ 
        type, 
        title: type === "INFANT" || type === "CHILD" ? "ด.ช." : "นาย", 
        thFirst: "", 
        thLast: "", 
        enFirst: "", 
        enLast: "", 
        gender: "MALE", 
        allergyId: "" 
      });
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
          <div className="grid md:grid-cols-12 gap-6 bg-[#F8FAFC] p-8 border border-[#E2E8F0] rounded-[2rem]">
            {/* Title */}
            <div className="space-y-2 col-span-12 md:col-span-3">
              <label className="flex items-center gap-2 text-xs font-bold text-[#64748B] ml-1 uppercase tracking-widest">
                คำนำหน้า *
              </label>
              <select
                {...register("contact.title")}
                className="w-full bg-white p-4 rounded-xl font-bold text-[#1E293B] border border-[#E2E8F0] outline-none focus:border-[#10B981] transition-all"
              >
                <option value="">เลือก</option>
                <option value="นาย">นาย</option>
                <option value="นาง">นาง</option>
                <option value="นางสาว">นางสาว</option>
              </select>
              {errors.contact?.title && <p className="text-rose-500 text-[10px] font-bold ml-1">{errors.contact.title.message}</p>}
            </div>

            {/* Thai Name */}
            <div className="space-y-2 col-span-12 md:col-span-4">
              <label className="flex items-center gap-2 text-xs font-bold text-[#64748B] ml-1 tracking-widest">
                ชื่อ (ภาษาไทย) *
              </label>
              <input
                {...register("contact.thFirst")}
                placeholder="สมชาย"
                className="w-full bg-white p-4 rounded-xl font-bold text-[#1E293B] border border-[#E2E8F0] outline-none focus:border-[#10B981] transition-all placeholder:text-[#CBD5E1]"
              />
              {errors.contact?.thFirst && <p className="text-rose-500 text-[10px] font-bold ml-1">{errors.contact.thFirst.message}</p>}
            </div>
            
            <div className="space-y-2 col-span-12 md:col-span-5">
              <label className="flex items-center gap-2 text-xs font-bold text-[#64748B] ml-1 tracking-widest">
                นามสกุล (ภาษาไทย) *
              </label>
              <input
                {...register("contact.thLast")}
                placeholder="ใจดี"
                className="w-full bg-white p-4 rounded-xl font-bold text-[#1E293B] border border-[#E2E8F0] outline-none focus:border-[#10B981] transition-all placeholder:text-[#CBD5E1]"
              />
              {errors.contact?.thLast && <p className="text-rose-500 text-[10px] font-bold ml-1">{errors.contact.thLast.message}</p>}
            </div>

            {/* English Name */}
            <div className="space-y-2 col-span-12 md:col-span-3 md:col-start-4">
              <label className="flex items-center gap-2 text-xs font-bold text-[#64748B] ml-1 tracking-widest">
                First Name (Eng) *
              </label>
              <input
                {...register("contact.enFirst")}
                placeholder="Somchai"
                className="w-full bg-white p-4 rounded-xl font-bold text-[#1E293B] border border-[#E2E8F0] outline-none focus:border-[#10B981] transition-all placeholder:text-[#CBD5E1]"
              />
              {errors.contact?.enFirst && <p className="text-rose-500 text-[10px] font-bold ml-1">{errors.contact.enFirst.message}</p>}
            </div>

            <div className="space-y-2 col-span-12 md:col-span-5">
              <label className="flex items-center gap-2 text-xs font-bold text-[#64748B] ml-1 tracking-widest">
                Last Name (Eng) *
              </label>
              <input
                {...register("contact.enLast")}
                placeholder="Jaidee"
                className="w-full bg-white p-4 rounded-xl font-bold text-[#1E293B] border border-[#E2E8F0] outline-none focus:border-[#10B981] transition-all placeholder:text-[#CBD5E1]"
              />
              {errors.contact?.enLast && <p className="text-rose-500 text-[10px] font-bold ml-1">{errors.contact.enLast.message}</p>}
            </div>

            {/* Contact Details */}
            <div className="space-y-2 col-span-12 md:col-span-6">
              <label className="flex items-center gap-2 text-xs font-bold text-[#64748B] ml-1 uppercase tracking-widest">
                <Phone size={14} className="text-[#10B981]" />
                เบอร์โทรติดต่อ *
              </label>
              <input
                {...register("contact.phone")}
                placeholder="0812345678"
                className="w-full bg-white p-4 rounded-xl font-bold text-[#1E293B] border border-[#E2E8F0] outline-none focus:border-[#10B981] transition-all placeholder:text-[#CBD5E1]"
              />
              {errors.contact?.phone && <p className="text-rose-500 text-[10px] font-bold ml-1">{errors.contact.phone.message}</p>}
            </div>

            <div className="space-y-2 col-span-12 md:col-span-6">
              <label className="flex items-center gap-2 text-xs font-bold text-[#64748B] ml-1 uppercase tracking-widest">
                <Mail size={14} className="text-[#10B981]" />
                อีเมล *
              </label>
              <input
                {...register("contact.email")}
                placeholder="email@example.com"
                className="w-full bg-white p-4 rounded-xl font-bold text-[#1E293B] border border-[#E2E8F0] outline-none focus:border-[#10B981] transition-all placeholder:text-[#CBD5E1]"
              />
              {errors.contact?.email && <p className="text-rose-500 text-[10px] font-bold ml-1">{errors.contact.email.message}</p>}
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
            {fields.map((field, index) => {
              const currentType = watch(`attendees.${index}.type`);
              const emoji = currentType === "INFANT" ? "👶" : currentType === "CHILD" ? "🧒" : "🧔";
              const label = currentType === "INFANT" ? "เด็กทารก (0-2 ปี)" : currentType === "CHILD" ? "เด็ก (2-11 ปี)" : "ผู้ใหญ่";

              return (
                <div key={field.id} className="bg-white rounded-[2rem] border-2 border-[#E2E8F0] overflow-hidden shadow-sm hover:border-[#10B981] transition-colors relative">
                  <div className="bg-[#F8FAFC] px-8 py-5 flex justify-between items-center border-b border-[#E2E8F0]">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{emoji}</span>
                      <span className="text-sm font-black text-[#1E293B] tracking-wide">ผู้เดินทางคนที่ {index + 1} ({label})</span>
                    </div>
                    {fields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemovePassenger(index)}
                        className="w-8 h-8 bg-white border border-[#E2E8F0] text-rose-500 rounded-full flex items-center justify-center hover:bg-rose-50 hover:border-rose-200 transition-all"
                        title="ลบผู้เดินทาง"
                      >
                        <X size={16} strokeWidth={3} />
                      </button>
                    )}
                  </div>

                  <div className="p-8 grid md:grid-cols-12 gap-6">
                    {/* Hidden Type Input */}
                    <input type="hidden" {...register(`attendees.${index}.type`)} />

                    <div className="space-y-2 col-span-12 md:col-span-3">
                      <label className="text-[10px] font-black text-[#94A3B8] uppercase tracking-widest ml-1">คำนำหน้า *</label>
                      <select
                        {...register(`attendees.${index}.title`)}
                        className="w-full bg-[#F8FAFC] p-4 rounded-xl font-bold text-[#1E293B] border border-[#E2E8F0] outline-none edit-focus"
                      >
                        <option value="">เลือก</option>
                        {currentType === "ADULT" ? (
                          <>
                            <option value="นาย">นาย</option>
                            <option value="นาง">นาง</option>
                            <option value="นางสาว">นางสาว</option>
                          </>
                        ) : (
                          <>
                            <option value="ด.ช.">เด็กชาย (ด.ช.)</option>
                            <option value="ด.ญ.">เด็กหญิง (ด.ญ.)</option>
                          </>
                        )}
                      </select>
                      {errors.attendees?.[index]?.title && <p className="text-rose-500 text-[10px] font-bold mt-1">{errors.attendees[index]?.title?.message}</p>}
                    </div>

                    <div className="space-y-2 col-span-12 md:col-span-4">
                      <label className="text-[10px] font-black text-[#94A3B8] uppercase tracking-widest ml-1">ชื่อ (ภาษาไทย) *</label>
                      <input
                        {...register(`attendees.${index}.thFirst`)}
                        placeholder="ชื่อไทย"
                        className="w-full bg-[#F8FAFC] p-4 rounded-xl font-bold text-[#1E293B] border border-[#E2E8F0] outline-none edit-focus placeholder:text-[#CBD5E1]"
                      />
                      {errors.attendees?.[index]?.thFirst && <p className="text-rose-500 text-[10px] font-bold mt-1">{errors.attendees[index]?.thFirst?.message}</p>}
                    </div>

                    <div className="space-y-2 col-span-12 md:col-span-5">
                      <label className="text-[10px] font-black text-[#94A3B8] uppercase tracking-widest ml-1">นามสกุล (ภาษาไทย) *</label>
                      <input
                        {...register(`attendees.${index}.thLast`)}
                        placeholder="นามสกุลไทย"
                        className="w-full bg-[#F8FAFC] p-4 rounded-xl font-bold text-[#1E293B] border border-[#E2E8F0] outline-none edit-focus placeholder:text-[#CBD5E1]"
                      />
                      {errors.attendees?.[index]?.thLast && <p className="text-rose-500 text-[10px] font-bold mt-1">{errors.attendees[index]?.thLast?.message}</p>}
                    </div>

                    <div className="space-y-2 col-span-12 md:col-span-3 md:col-start-4">
                      <label className="text-[10px] font-black text-[#94A3B8] uppercase tracking-widest ml-1">First Name (Eng) *</label>
                      <input
                        {...register(`attendees.${index}.enFirst`)}
                        placeholder="First Name"
                        className="w-full bg-[#F8FAFC] p-4 rounded-xl font-bold text-[#1E293B] border border-[#E2E8F0] outline-none edit-focus placeholder:text-[#CBD5E1]"
                      />
                      {errors.attendees?.[index]?.enFirst && <p className="text-rose-500 text-[10px] font-bold mt-1">{errors.attendees[index]?.enFirst?.message}</p>}
                    </div>

                    <div className="space-y-2 col-span-12 md:col-span-5">
                      <label className="text-[10px] font-black text-[#94A3B8] uppercase tracking-widest ml-1">Last Name (Eng) *</label>
                      <input
                        {...register(`attendees.${index}.enLast`)}
                        placeholder="Last Name"
                        className="w-full bg-[#F8FAFC] p-4 rounded-xl font-bold text-[#1E293B] border border-[#E2E8F0] outline-none edit-focus placeholder:text-[#CBD5E1]"
                      />
                      {errors.attendees?.[index]?.enLast && <p className="text-rose-500 text-[10px] font-bold mt-1">{errors.attendees[index]?.enLast?.message}</p>}
                    </div>

                    <div className="space-y-2 col-span-12 md:col-span-4">
                      <label className="text-[10px] font-black text-[#94A3B8] uppercase tracking-widest ml-1">เพศ</label>
                      <select
                        {...register(`attendees.${index}.gender`)}
                        className="w-full bg-[#F8FAFC] p-4 rounded-xl font-bold text-[#1E293B] border border-[#E2E8F0] outline-none edit-focus"
                      >
                        <option value="MALE">ชาย</option>
                        <option value="FEMALE">หญิง</option>
                        <option value="OTHER">อื่นๆ</option>
                      </select>
                    </div>

                    <div className="space-y-2 col-span-12 md:col-span-8">
                      <label className="text-[10px] font-black text-[#94A3B8] uppercase tracking-widest ml-1">อาหารที่แพ้ / ข้อจำกัด (ถ้ามี)</label>
                      <input
                        {...register(`attendees.${index}.allergyId`)}
                        placeholder="เช่น แพ้อาหารทะเล, ทานมังสวิรัติ"
                        className="w-full bg-[#F8FAFC] p-4 rounded-xl font-bold text-[#1E293B] border border-[#E2E8F0] outline-none edit-focus placeholder:text-[#CBD5E1]"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Add Passenger Controls */}
        <div className="bg-[#F8FAFC] p-6 rounded-[2rem] flex flex-wrap gap-4 items-center justify-center border border-[#E2E8F0]">
          <span className="text-xs font-black text-[#94A3B8] uppercase tracking-[0.2em] mr-2">เพิ่มผู้เดินทาง:</span>
          <button
            type="button"
            onClick={() => handleAddPassenger("ADULT")}
            className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-[#E2E8F0] text-[#1E293B] rounded-xl text-xs font-black hover:border-[#10B981] hover:text-[#10B981] transition-all"
          >
            <Plus size={14} /> ผู้ใหญ่ (12+ ปี)
          </button>
          <button
            type="button"
            onClick={() => handleAddPassenger("CHILD")}
            className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-[#E2E8F0] text-[#1E293B] rounded-xl text-xs font-black hover:border-[#10B981] hover:text-[#10B981] transition-all"
          >
            <Plus size={14} /> เด็ก (2-11 ปี)
          </button>
          <button
            type="button"
            onClick={() => handleAddPassenger("INFANT")}
            className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-[#E2E8F0] text-[#1E293B] rounded-xl text-xs font-black hover:border-[#10B981] hover:text-[#10B981] transition-all"
          >
            <Plus size={14} /> เด็กทารก (0-2 ปี)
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
          className="flex items-center gap-3 px-12 py-5 bg-[#10B981] text-white rounded-2xl font-black text-lg uppercase tracking-widest hover:bg-[#059669] transition-all shadow-xl shadow-emerald-500/20 group"
        >
          ถัดไป
          <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
      <style>{`
        .edit-focus:focus {
          border-color: #10B981 !important;
          box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.1) !important;
        }
      `}</style>
    </form>
  );
};