"use client";

import React from 'react';
import Link from 'next/link';

export default function LoginPage() {
    return (
        <div className="min-h-screen flex w-full bg-white font-sans">
            {/* ฝั่งซ้าย: รูปภาพพื้นหลัง (ซ่อนในมือถือ) */}
            <div
                className="hidden lg:flex w-1/2 relative bg-cover bg-center"
                style={{
                    backgroundImage: "url('/login-bg.png')",
                    backgroundColor: "#1A2B44"
                }}
            >
                {/* เมนูมุมซ้ายบน - ใช้ SVG Code แทน lucide */}
                <div className="absolute top-8 left-8 flex items-center text-white cursor-pointer hover:opacity-80 transition drop-shadow-md">
                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="mr-3">
                        <line x1="4" x2="20" y1="12" y2="12" /><line x1="4" x2="20" y1="6" y2="6" /><line x1="4" x2="20" y1="18" y2="18" />
                    </svg>
                    <span className="text-xl font-bold tracking-wide">Menu</span>
                </div>
            </div>

            {/* ฝั่งขวา: ฟอร์มเข้าสู่ระบบ */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
                <div className="max-w-md w-full">

                    {/* Logo Section */}
                    <div className="flex items-center justify-between mb-10">
                        <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">
                            Tour Thai Hub
                        </h1>
                        <div className="w-16 h-16 rounded-xl border border-gray-100 shadow-sm flex items-center justify-center p-2 bg-gray-50">
                            {/* ตรวจสอบชื่อไฟล์รูปในโฟลเดอร์ public ให้ตรงกัน */}
                            <img src="/logo (1).png" alt="Logo" className="w-full h-full object-contain" />
                        </div>
                    </div>

                    <h2 className="text-2xl font-bold text-gray-800 mb-10">เข้าสู่ระบบ</h2>

                    <form className="space-y-6">
                        {/* ช่องกรอกอีเมล */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                อีเมลของคุณ
                            </label>
                            <input
                                type="email"
                                placeholder="username@gmail.com"
                                className="w-full px-6 py-4 rounded-full border border-gray-300 focus:outline-none focus:border-[#17C671] focus:ring-1 focus:ring-[#17C671] transition text-gray-700"
                            />
                        </div>

                        {/* ช่องกรอกรหัสผ่าน (ไม่มีไอคอนรูปตา) */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                รหัสผ่าน
                            </label>
                            <input
                                type="password"
                                placeholder="Password"
                                className="w-full px-6 py-4 rounded-full border border-gray-300 focus:outline-none focus:border-[#17C671] focus:ring-1 focus:ring-[#17C671] transition text-gray-700"
                            />
                        </div>

                        {/* ลืมรหัสผ่าน */}
                        <div className="flex justify-start pt-1">
                            <Link href="/forgot-password" className="text-sm text-blue-600 font-medium hover:underline">
                                ลืมรหัสผ่าน?
                            </Link>
                        </div>

                        {/* ปุ่มเข้าสู่ระบบ */}
                        <button
                            type="button"
                            className="w-full bg-[#17C671] hover:bg-[#14b063] text-white font-bold py-4 rounded-full transition-all text-lg mt-4 shadow-md active:scale-95"
                        >
                            เข้าสู่ระบบ
                        </button>
                    </form>

                    {/* เส้นคั่นกลาง */}
                    <div className="mt-12 relative flex items-center justify-center">
                        <div className="border-t border-gray-200 w-full absolute"></div>
                        <span className="bg-white px-4 text-sm text-gray-400 relative z-10 font-medium">
                            หรือเข้าสู่ระบบด้วย
                        </span>
                    </div>

                    {/* ปุ่ม Social Login (ดึงรูปจาก URL ภายนอก) */}
                    <div className="flex justify-center gap-5 mt-8">
                        <button className="w-24 h-14 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition shadow-sm bg-white">
                            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-6 h-6" />
                        </button>
                        <button className="w-24 h-14 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition shadow-sm bg-white">
                            <img src="https://www.svgrepo.com/show/475647/facebook-color.svg" alt="Facebook" className="w-6 h-6" />
                        </button>
                    </div>

                    {/* ลิงก์ไปหน้าสมัครสมาชิก */}
                    <p className="text-center text-sm text-gray-400 mt-12 font-medium">
                        ยังไม่มีบัญชีผู้ใช้?
                        <Link href="/register" className="text-blue-600 font-bold hover:underline ml-1">
                            สมัครใช้งาน
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}