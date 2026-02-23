import React from 'react';
import Link from 'next/link';
import { EyeOff, ChevronLeft } from 'lucide-react';
import Image from 'next/image';

export default function RegisterPage() {
    return (
        // ล็อกความสูงไว้ที่ 1 หน้าจอ (h-screen)
        <div className="h-screen flex w-full bg-white overflow-hidden">

            {/* ฝั่งซ้าย: รูปภาพพื้นหลัง */}
            <div
                className="hidden lg:flex w-1/2 relative bg-cover bg-center"
                style={{ backgroundImage: "url('/login-bg.png')" }} // เปลี่ยนชื่อไฟล์ให้ตรงกับรูปวิวของคุณ
            >
                <div className="absolute top-8 left-8">
                    <Link href="/" className="flex items-center text-white text-lg font-medium hover:text-gray-200 transition drop-shadow-md">
                        <ChevronLeft className="w-6 h-6 mr-1" />
                        กลับสู่หน้าหลัก
                    </Link>
                </div>
            </div>

            {/* ฝั่งขวา: ฟอร์มสมัครสมาชิก (ใส่ h-full และ overflow-y-auto เพื่อให้ scroll ได้) */}
            <div className="w-full lg:w-1/2 h-full flex flex-col items-center overflow-y-auto pt-12 pb-24 px-8 sm:px-12">
                {/* pb-24 คือการเว้นที่ว่างด้านล่างสุด เพื่อให้เวลาเลื่อนลงมาแล้วปุ่มไม่ติดขอบจอ */}
                <div className="max-w-md w-full">

                    {/* ---------------- เริ่มต้นส่วนหัว (Header) ---------------- */}
                    <div className="flex items-start justify-between w-full mb-10">
                        <div className="pr-4">
                            <h1 className="text-[28px] sm:text-3xl font-extrabold text-[#0B1F3B] leading-tight mb-3">
                                ยินดีต้อนรับสู่ TOUR THAI HUB
                            </h1>
                            <p className="text-gray-500 text-sm sm:text-base">
                                <span className="font-bold text-gray-800 underline decoration-2 underline-offset-4">
                                    สร้างบัญชีฟรี
                                </span>
                                {' '}เพื่อเริ่มต้นการเดินทางครั้งใหม่ของคุณ
                            </p>
                        </div>

                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border border-gray-100 shadow-md flex items-center justify-center p-2.5 flex-shrink-0 bg-white">
                            <Image
                                src="/logo (1).png"
                                alt="Tour Thai Hub Logo"
                                width={60}
                                height={60}
                                className="object-contain w-full h-full"
                            />
                        </div>
                    </div>
                    {/* ---------------- สิ้นสุดส่วนหัว (Header) ---------------- */}

                    {/* ฟอร์มกรอกข้อมูล */}
                    <form className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">ชื่อเต็มของคุณ</label>
                            <input type="text" placeholder="ชื่อ-นามสกุล" className="w-full px-5 py-4 rounded-full border border-gray-300 focus:outline-none focus:border-[#17C671] focus:ring-1 focus:ring-[#17C671] transition" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">อีเมลของคุณ</label>
                            <input type="email" placeholder="username@gmail.com" className="w-full px-5 py-4 rounded-full border border-gray-300 focus:outline-none focus:border-[#17C671] focus:ring-1 focus:ring-[#17C671] transition" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">เบอร์โทรศัพท์</label>
                            <input type="tel" placeholder="061-xxx-xxxx" className="w-full px-5 py-4 rounded-full border border-gray-300 focus:outline-none focus:border-[#17C671] focus:ring-1 focus:ring-[#17C671] transition" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">รหัสผ่าน</label>
                            <div className="relative">
                                <input type="password" placeholder="••••••••" className="w-full px-5 py-4 rounded-full border border-gray-300 focus:outline-none focus:border-[#17C671] focus:ring-1 focus:ring-[#17C671] transition" />
                                <EyeOff className="absolute right-5 top-4 text-gray-400 w-5 h-5 cursor-pointer hover:text-gray-600 transition" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">ยืนยันรหัสผ่าน</label>
                            <div className="relative">
                                <input type="password" placeholder="••••••••" className="w-full px-5 py-4 rounded-full border border-gray-300 focus:outline-none focus:border-[#17C671] focus:ring-1 focus:ring-[#17C671] transition" />
                                <EyeOff className="absolute right-5 top-4 text-gray-400 w-5 h-5 cursor-pointer hover:text-gray-600 transition" />
                            </div>
                        </div>

                        {/* Checkbox ยอมรับเงื่อนไข */}
                        <div className="flex items-start mt-6">
                            <div className="flex items-center h-5">
                                <input id="terms" type="checkbox" className="w-5 h-5 border border-gray-300 rounded focus:ring-2 focus:ring-[#17C671] accent-[#17C671] cursor-pointer" />
                            </div>
                            <label htmlFor="terms" className="ml-3 text-sm text-gray-600 cursor-pointer">
                                ฉันยอมรับข้อกำหนดและเงื่อนไข รวมถึงนโยบายความเป็นส่วนตัว
                            </label>
                        </div>

                        {/* ปุ่มสมัครสมาชิก */}
                        <button type="button" className="w-full bg-[#17C671] hover:bg-[#15b265] text-white font-bold py-4 rounded-full transition-colors text-lg mt-8 shadow-md">
                            สมัครสมาชิก
                        </button>
                    </form>

                    {/* เส้นคั่นกลาง */}
                    <div className="mt-8 relative flex items-center justify-center">
                        <div className="border-t border-gray-200 w-full absolute"></div>
                        <span className="bg-white px-4 text-sm text-gray-500 relative z-10">หรือล็อคอินด้วย</span>
                    </div>

                    {/* Social Login */}
                    <div className="flex justify-center gap-6 mt-6">
                        <button className="w-28 h-14 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition shadow-sm">
                            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-6 h-6" />
                        </button>
                        <button className="w-28 h-14 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition shadow-sm">
                            <img src="https://www.svgrepo.com/show/475647/facebook-color.svg" alt="Facebook" className="w-6 h-6" />
                        </button>
                    </div>

                    <p className="text-center text-sm text-gray-800 mt-10 font-medium">
                        Already have an account? <Link href="/login" className="text-black font-bold hover:underline ml-1">Log in Here</Link>
                    </p>

                </div>
            </div>
        </div>
    );
}