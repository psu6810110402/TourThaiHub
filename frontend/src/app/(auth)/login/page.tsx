"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import LoginForm from "@/components/features/auth/LoginForm";
import { ArrowLeft, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

const Login: React.FC = () => {
  return (
    <div className="flex min-h-screen w-full bg-slate-50 font-sans">
      {/* 1. Left Side - Image/Brand Section (Hidden on Mobile) */}
      <div className="hidden lg:flex w-[45%] relative overflow-hidden bg-slate-900">
        <motion.div
          initial={{ scale: 1.05 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="absolute inset-0 z-0"
        >
          <img
            src="https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&q=80&w=1200"
            alt="Login Background - Thailand Temple"
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent"></div>
        </motion.div>

        {/* Navigation & Branding Overlay */}
        <div className="relative z-10 p-12 flex flex-col justify-between h-full w-full">
          <Link
            href="/"
            className="flex items-center gap-2 text-white/80 hover:text-white transition-colors w-fit group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium text-sm">กลับสู่หน้าหลัก</span>
          </Link>

          <div className="mb-12">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-4xl lg:text-5xl font-bold text-white leading-tight mb-4"
            >
              ค้นพบสิ่งที่ยังไม่เคยเห็น
              <br />
              ความงามของเมืองไทย
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-slate-300 text-lg max-w-md"
            >
              เข้าสู่ระบบเพื่อจัดการการจอง ค้นหาแพ็คเกจสุดพิเศษ
              และเริ่มต้นการเดินทางครั้งต่อไปของคุณ
            </motion.p>
          </div>
        </div>
      </div>

      {/* 2. Right Side - Form Section */}
      <div className="w-full lg:w-[55%] flex items-center justify-center relative p-6 sm:p-12">
        {/* Mobile Back Button */}
        <div className="lg:hidden absolute top-6 left-6 z-20">
          <Link
            href="/"
            className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors bg-white/50 backdrop-blur-md px-4 py-2 rounded-full border border-slate-200 shadow-sm text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            กลับ
          </Link>
        </div>

        {/* Subtle Background Elements */}
        <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-teal-400/10 blur-[100px] rounded-full pointer-events-none"></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-96 h-96 bg-blue-400/10 blur-[100px] rounded-full pointer-events-none"></div>

        <div className="w-full max-w-md relative z-10">
          <Suspense fallback={
            <div className="flex justify-center p-12">
              <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
            </div>
          }>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
};

export default Login;
