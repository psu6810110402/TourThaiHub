"use client";
import React from 'react';
import Link from 'next/link';

export default function LoginPage() {
    return (
        <div className="flex min-h-screen w-full bg-white overflow-hidden font-sans">
            {/* 1. Left Side - Image Section */}
            <div className="hidden md:flex md:w-1/2 relative">
                <img
                    src="/login-bg.png"
                    alt="Login Background"
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/20"></div>

                <div className="absolute top-8 left-8 z-10">
                    <Link
                        href="/"
                        className="flex items-center gap-2 text-white hover:text-gray-200 font-semibold"
                    >
                        <span>← กลับสู่หน้าหลัก</span> {/* ใช้ลูกศร text แทนไอคอน */}
                    </Link>
                </div>
            </div>

            {/* 2. Right Side - Form Section */}
            <div className="w-full md:w-1/2 flex items-center justify-center p-12">
                <div className="max-w-md w-full">
                    <div className="text-center mb-10">
                        <h1 className="text-4xl font-extrabold text-gray-900">เข้าสู่ระบบ</h1>
                        <p className="text-gray-500 mt-3 text-lg">ยินดีต้อนรับกลับมา! กรุณาลงชื่อเข้าใช้งาน</p>
                    </div>

                    <form className="space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">อีเมลของคุณ</label>
                            <input
                                type="email"
                                placeholder="username@gmail.com"
                                className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-3xl focus:outline-none focus:ring-2 focus:ring-[#17C671]"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">รหัสผ่าน</label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-3xl focus:outline-none focus:ring-2 focus:ring-[#17C671]"
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full py-4 bg-[#17C671] hover:bg-[#14b365] text-white rounded-3xl font-bold text-lg shadow-lg shadow-green-500/20 transition-all"
                        >
                            เข้าสู่ระบบ
                        </button>

                        <div className="text-center mt-8">
                            <span className="text-gray-500">ยังไม่มีบัญชีใช่หรือไม่? </span>
                            <Link href="/register" className="text-[#17C671] font-bold hover:underline">
                                สมัครสมาชิกใหม่
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}