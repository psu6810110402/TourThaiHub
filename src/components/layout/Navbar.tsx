'use client'; // 1. ต้องเพิ่มบรรทัดนี้บนสุด เพื่อให้ใช้ usePathname ได้

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation'; // 2. Import เครื่องมือเช็ค URL

const Navbar = () => {
    const pathname = usePathname(); // 3. ดึง URL ปัจจุบันมาเก็บไว้

    // 4. เช็คว่าถ้าผู้ใช้อยู่หน้า /login หรือ /register ให้ซ่อน Navbar (return null)
    if (pathname === '/login' || pathname === '/register') {
        return null;
    }

    // ด้านล่างนี้คือโค้ดเดิมของคุณทั้งหมดเลยครับ
    return (
        <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200 shadow-sm">
            <div className="max-w-7xl mx-auto px-8 h-16 flex items-center justify-between">

                {/* Logo Section */}
                <Link href="/" className="flex items-center gap-2">
                    <Image
                        src="/logo (1).png"
                        alt="TourThaiHub Logo"
                        width={52}
                        height={42}
                        className="object-contain"
                    />
                    <span className="text-[#0B1F3B] font-bold text-xl">TourThaiHub</span>
                </Link>

                {/* Menu Section (ชิดขวา) */}
                <div className="flex items-center gap-8">
                    <ul className="hidden md:flex items-center gap-8 text-gray-600 font-medium">
                        <li><Link href="/" className="hover:text-emerald-600 transition-colors">หน้าหลัก</Link></li>
                        <li><Link href="/about" className="hover:text-emerald-600 transition-colors">เกี่ยวกับเรา</Link></li>
                        <li><Link href="/contact" className="hover:text-emerald-600 transition-colors">ติดต่อเรา</Link></li>
                    </ul>

                    <div className="flex items-center gap-4 border-l pl-6">
                        <Link href="/login" className="bg-emerald-500 text-white px-5 py-2 rounded-lg hover:bg-emerald-600 transition">
                            เข้าสู่ระบบ
                        </Link>
                    </div>
                </div>

            </div>
        </nav>
    );
};

export default Navbar;