"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { contactApi } from "@/lib/api";
import { toast } from "react-hot-toast";

interface ContactFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

const SUBJECTS = [
  "สอบถามข้อมูลทั่วไป",
  "แจ้งปัญหาการจอง",
  "แจ้งปัญหาการชำระเงิน",
  "ข้อเสนอแนะ/ติชม",
  "อื่นๆ",
];

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>({
    defaultValues: {
      subject: "สอบถามข้อมูลทั่วไป",
    },
  });

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    try {
      await contactApi.submitMessage(data);
      toast.success("ส่งข้อความสำเร็จ! เจ้าหน้าที่จะติดต่อกลับโดยเร็วที่สุด");
      reset();
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-28 pb-20 px-4">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-[#0B1F3B] mb-4">ติดต่อเรา</h1>
        <p className="text-gray-500">
          มีคำถามหรือข้อเสนอแนะใด ๆ โปรดส่งข้อความถึงเราได้เลย!
        </p>
      </div>

      {/* Main Card */}
      <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row min-h-[600px]">
        {/* Left Panel */}
        <div className="bg-[#10B981] w-full md:w-2/5 p-10 text-white relative flex flex-col">
          <h2 className="text-2xl font-bold mb-2">ข้อมูลการติดต่อลูกค้า</h2>
          <p className="text-emerald-100 mb-12">
            เตรียมข้อมูลให้พร้อมก่อนติดต่อเพื่อความรวดเร็ว!
          </p>

          <div className="space-y-8 flex-grow">
            <div className="flex items-center gap-4">
              <span className="text-2xl">📞</span>
              <span>+66 2 123 4567</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-2xl">✉️</span>
              <span>contact@tourthaihub.com</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-2xl">📍</span>
              <span>กรุงเทพมหานคร, ประเทศไทย</span>
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="w-full md:w-3/5 p-10 lg:p-16">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-slate-700">
                  ชื่อจริง
                </label>
                <input
                  {...register("firstName", { required: "กรุณาระบุชื่อจริง" })}
                  placeholder="เช่น สมชาย"
                  className="px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all bg-slate-50 focus:bg-white"
                />
                {errors.firstName && (
                  <span className="text-red-500 text-xs">
                    {errors.firstName.message}
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-slate-700">
                  นามสกุล
                </label>
                <input
                  {...register("lastName", { required: "กรุณาระบุนามสกุล" })}
                  placeholder="เช่น สายชล"
                  className="px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all bg-slate-50 focus:bg-white"
                />
                {errors.lastName && (
                  <span className="text-red-500 text-xs">
                    {errors.lastName.message}
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-slate-700">
                  อีเมล
                </label>
                <input
                  {...register("email", {
                    required: "กรุณาระบุอีเมล",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "รูปแบบอีเมลไม่ถูกต้อง",
                    },
                  })}
                  type="email"
                  placeholder="name@example.com"
                  className="px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all bg-slate-50 focus:bg-white"
                />
                {errors.email && (
                  <span className="text-red-500 text-xs">
                    {errors.email.message}
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-slate-700">
                  เบอร์โทรศัพท์ (ถ้ามี)
                </label>
                <input
                  {...register("phone")}
                  type="tel"
                  placeholder="081-234-5678"
                  className="px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all bg-slate-50 focus:bg-white"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-slate-700">
                หัวข้อที่ต้องการติดต่อ
              </label>
              <select
                {...register("subject")}
                className="px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all bg-slate-50 focus:bg-white appearance-none cursor-pointer"
              >
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-slate-700">
                ข้อความ
              </label>
              <textarea
                {...register("message", { required: "กรุณาระบุข้อความ" })}
                placeholder="พิมพ์ข้อความที่ต้องการแจ้งเราที่นี่..."
                rows={3}
                className="px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all bg-slate-50 focus:bg-white resize-none"
              />
              {errors.message && (
                <span className="text-red-500 text-xs">
                  {errors.message.message}
                </span>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#10B981] hover:bg-[#059669] text-white px-8 py-4 rounded-xl font-bold transition-all shadow-lg shadow-emerald-200 active:scale-[0.98] disabled:bg-emerald-300 disabled:shadow-none"
              >
                {isSubmitting ? "กำลังส่งข้อมูล..." : "ส่งข้อความถึงเรา"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
