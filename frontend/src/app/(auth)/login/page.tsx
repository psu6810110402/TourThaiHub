"use client";
import React from "react";
import Link from "next/link";
import LoginForm from "@/components/features/auth/LoginForm";

const Login: React.FC = () => {
  return (
    <div className="flex min-h-screen w-full bg-white overflow-hidden">
      {/* 1. Left Side - Image Section */}
      <div className="hidden md:flex w-1/2 relative">
        <img
          src="/login-bg.png" // 2. เรียกใช้รูปจาก public โดยตรง (ไม่ต้อง import)
          alt="Login Background"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/10"></div> {/* Overlay */}
        {/* Menu Button (Mockup) */}
        <div className="absolute top-8 left-8 text-white flex items-center gap-2 z-10">
          {/* 3. เปลี่ยน to="/" เป็น href="/" */}
          <Link
            href="/"
            className="flex items-center gap-2 text-white hover:text-gray-200"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-6 h-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
              />
            </svg>
            Back to Home
          </Link>
        </div>
      </div>

      {/* 2. Right Side - Form Section */}
      <div className="w-full md:w-1/2 flex items-center justify-center bg-white relative h-full overflow-y-auto py-12 md:py-0">
        {/* Mobile Back Button */}
        <div className="md:hidden absolute top-6 left-6">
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
        <LoginForm />
      </div>
    </div>
  );
};

export default Login;
