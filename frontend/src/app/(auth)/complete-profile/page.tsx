"use client";
import React, { Suspense } from "react";
import Link from "next/link";
import CompleteProfileForm from "@/components/features/auth/CompleteProfileForm";
import { ArrowLeft, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

const CompleteProfilePage: React.FC = () => {
  return (
    <div className="flex min-h-screen w-full bg-slate-50 font-sans">
      {/* Left Side - Visual Section */}
      <div className="hidden lg:flex w-[45%] relative overflow-hidden bg-slate-900">
        <motion.div
          initial={{ scale: 1.05 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="absolute inset-0 z-0"
        >
          <img
            src="https://images.unsplash.com/photo-1528181304800-2f143c8c8ad8?auto=format&fit=crop&q=80&w=1200"
            alt="Thailand Background"
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent"></div>
        </motion.div>

        <div className="relative z-10 p-12 flex flex-col justify-between h-full w-full text-white">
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
              className="text-4xl lg:text-5xl font-bold leading-tight mb-4"
            >
              One step closer to
              <br />
              your dream trip.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-slate-300 text-lg max-w-md"
            >
              กรอกข้อมูลเพียงเล็กน้อย เพื่อให้เราดูแลการเดินทางของคุณได้อย่างดีที่สุด
            </motion.p>
          </div>
        </div>
      </div>

      {/* Right Side - Form Section */}
      <div className="w-full lg:w-[55%] flex items-center justify-center relative p-6 sm:p-12">
        {/* Subtle Background Elements */}
        <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-teal-400/10 blur-[100px] rounded-full pointer-events-none"></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-96 h-96 bg-blue-400/10 blur-[100px] rounded-full pointer-events-none"></div>

        <div className="w-full max-w-md relative z-10">
          <Suspense fallback={
            <div className="flex justify-center p-12">
              <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
            </div>
          }>
            <CompleteProfileForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
};

export default CompleteProfilePage;
