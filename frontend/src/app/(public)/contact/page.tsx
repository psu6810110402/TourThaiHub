"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { contactApi } from "@/lib/api";
import { toast } from "react-hot-toast";
import { motion } from "framer-motion";
import { Phone, Mail, MapPin, Send, MessageSquare, ChevronDown } from "lucide-react";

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

  const fadeInUp = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* 1. Hero Section */}
      <section className="relative h-[45vh] min-h-[400px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="/bgsearchtour.webp" 
            className="w-full h-full object-cover" 
            alt="Contact Us Background" 
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-[#F8FAFC]" />
        </div>
        
        <motion.div 
          {...fadeInUp}
          className="relative z-10 text-center px-4"
        >
          <div className="inline-block px-4 py-1.5 mb-6 rounded-full bg-emerald-500/20 backdrop-blur-md border border-emerald-500/30 text-emerald-300 text-sm font-black tracking-widest uppercase">
            Get In Touch
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 drop-shadow-2xl">
            Contact <span className="text-emerald-400">Us</span>
          </h1>
          <p className="text-xl text-white/90 max-w-2xl mx-auto font-medium leading-relaxed">
            มีคำถามหรือข้อเสนอแนะใด ๆ โปรดส่งข้อความถึงเราได้เลย เจ้าหน้าที่ของเรายินดีช่วยเหลือคุณเสมอ
          </p>
        </motion.div>
      </section>

      {/* 2. Main Content */}
      <section className="relative -mt-16 z-20 container mx-auto px-4 pb-20">
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-8">
          
          {/* Left Panel: Contact Info Card */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="w-full lg:w-[400px] bg-emerald-600 rounded-[3rem] p-10 text-white shadow-2xl shadow-emerald-700/20 relative overflow-hidden"
          >
            {/* Decorative background elements */}
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-black/10 rounded-full blur-3xl" />

            <div className="relative z-10">
              <h2 className="text-3xl font-black mb-4">ข้อมูลการติดต่อ</h2>
              <p className="text-emerald-50 mb-12 font-medium opacity-80">
                เตรียมข้อมูลให้พร้อมก่อนติดต่อเพื่อความรวดเร็วในการให้บริการ!
              </p>

              <div className="space-y-10">
                <div className="flex items-center gap-5 group">
                  <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center group-hover:bg-white group-hover:text-emerald-600 transition-all duration-300 shadow-xl border border-white/10">
                    <Phone className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-widest opacity-60 mb-1">Phone Number</p>
                    <p className="text-lg font-black">+66 2 123 4567</p>
                  </div>
                </div>

                <div className="flex items-center gap-5 group">
                  <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center group-hover:bg-white group-hover:text-emerald-600 transition-all duration-300 shadow-xl border border-white/10">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-widest opacity-60 mb-1">Email Address</p>
                    <p className="text-lg font-black">contact@tourthaihub.com</p>
                  </div>
                </div>

                <div className="flex items-center gap-5 group">
                  <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center group-hover:bg-white group-hover:text-emerald-600 transition-all duration-300 shadow-xl border border-white/10">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-widest opacity-60 mb-1">Main Location</p>
                    <p className="text-lg font-black">กรุงเทพมหานคร, ประเทศไทย</p>
                  </div>
                </div>
              </div>

              {/* Support Badge */}
              <div className="mt-16 bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/10">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-emerald-400 rounded-full flex items-center justify-center">
                    <MessageSquare size={18} className="text-emerald-900" />
                  </div>
                  <p className="font-bold text-sm">เราพร้อมรับรองและตอบคำถามของคุณตลอด 24 ชั่วโมง</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Panel: Form Card */}
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex-1 bg-white rounded-[3rem] p-10 md:p-14 shadow-xl shadow-slate-200/50 border border-slate-100"
          >
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                    ชื่อจริง
                  </label>
                  <input
                    {...register("firstName", { required: "กรุณาระบุชื่อจริง" })}
                    placeholder="เช่น สมชาย"
                    className="px-6 py-4 rounded-[1.5rem] border-2 border-slate-50 bg-slate-50 focus:border-emerald-500 focus:bg-white outline-none transition-all duration-300 font-bold text-slate-700 placeholder:text-slate-300"
                  />
                  {errors.firstName && (
                    <span className="text-rose-500 text-[10px] font-black uppercase ml-1">
                      {errors.firstName.message}
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                    นามสกุล
                  </label>
                  <input
                    {...register("lastName", { required: "กรุณาระบุนามสกุล" })}
                    placeholder="เช่น สายชล"
                    className="px-6 py-4 rounded-[1.5rem] border-2 border-slate-50 bg-slate-50 focus:border-emerald-500 focus:bg-white outline-none transition-all duration-300 font-bold text-slate-700 placeholder:text-slate-300"
                  />
                  {errors.lastName && (
                    <span className="text-rose-500 text-[10px] font-black uppercase ml-1">
                      {errors.lastName.message}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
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
                    className="px-6 py-4 rounded-[1.5rem] border-2 border-slate-50 bg-slate-50 focus:border-emerald-500 focus:bg-white outline-none transition-all duration-300 font-bold text-slate-700 placeholder:text-slate-300"
                  />
                  {errors.email && (
                    <span className="text-rose-500 text-[10px] font-black uppercase ml-1">
                      {errors.email.message}
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                    เบอร์โทรศัพท์ (ถ้ามี)
                  </label>
                  <input
                    {...register("phone")}
                    type="tel"
                    placeholder="081-234-5678"
                    className="px-6 py-4 rounded-[1.5rem] border-2 border-slate-50 bg-slate-50 focus:border-emerald-500 focus:bg-white outline-none transition-all duration-300 font-bold text-slate-700 placeholder:text-slate-300"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2 relative">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                  หัวข้อที่ต้องการติดต่อ
                </label>
                <div className="relative">
                  <select
                    {...register("subject")}
                    className="w-full px-6 py-4 rounded-[1.5rem] border-2 border-slate-50 bg-slate-50 focus:border-emerald-500 focus:bg-white outline-none transition-all duration-300 font-bold text-slate-700 appearance-none cursor-pointer"
                  >
                    {SUBJECTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={20} />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                  ข้อความ
                </label>
                <textarea
                  {...register("message", { required: "กรุณาระบุข้อความ" })}
                  placeholder="พิมพ์ข้อความที่ต้องการแจ้งเราที่นี่..."
                  rows={4}
                  className="px-6 py-4 rounded-[1.8rem] border-2 border-slate-50 bg-slate-50 focus:border-emerald-500 focus:bg-white outline-none transition-all duration-300 font-bold text-slate-700 placeholder:text-slate-300 resize-none"
                />
                {errors.message && (
                  <span className="text-rose-500 text-[10px] font-black uppercase ml-1">
                    {errors.message.message}
                  </span>
                )}
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#00A99D] hover:bg-[#008F85] text-white py-5 rounded-[2rem] font-black text-lg transition-all duration-500 shadow-xl shadow-emerald-500/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  {isSubmitting ? (
                    <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>ส่งข้อความถึงเรา</span>
                      <Send size={20} />
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
