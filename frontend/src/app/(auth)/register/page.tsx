"use client";
import React from "react";
import Link from "next/link";
import { RegisterForm } from "@/components/features/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen w-full bg-white overflow-hidden">
      {/* Left Side - Image Section */}
      <div className="hidden lg:flex w-1/2 relative bg-gray-50">
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent z-10" />
        <img
          src="https://images.unsplash.com/photo-1540304453527-62f0cefcbf24?q=80&w=1200&auto=format&fit=crop"
          alt="Register Background"
          className="w-full h-full object-cover"
        />
        {/* Menu Button (Back) */}
        <div className="absolute top-8 left-8 text-white flex items-center gap-2 z-20">
          <Link
            href="/"
            className="flex items-center gap-2 text-white hover:text-gray-200 transition-colors bg-black/20 px-4 py-2 rounded-full backdrop-blur-md border border-white/20"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-5 h-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
              />
            </svg>
            กลับสู่หน้าหลัก
          </Link>
        </div>

        <div className="absolute bottom-16 left-12 z-20 text-white max-w-lg">
          <h2 className="text-4xl font-bold mb-4 drop-shadow-md">
            เดินทางไปกับเรา
          </h2>
          <p className="text-lg opacity-90 drop-shadow-sm leading-relaxed">
            ค้นพบสถานที่ท่องเที่ยวที่สวยงามและประสบการณ์ที่น่าจดจำทั่วประเทศไทย
            สมัครสมาชิกวันนี้เพื่อรับข้อเสนอสุดพิเศษจาก TourThaiHub
          </p>
        </div>
      </div>

      {/* Right Side - Form Section */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-white relative h-full overflow-y-auto py-12 lg:py-0">
        {/* Mobile Back Button */}
        <div className="lg:hidden absolute top-6 left-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors bg-gray-100 px-4 py-2 rounded-full border border-gray-200"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-5 h-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
              />
            </svg>
            กลับสู่หน้าหลัก
          </Link>
        </div>
        <RegisterForm />
      </div>
    </div>
  );
}
