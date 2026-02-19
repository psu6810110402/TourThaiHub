import React from 'react';
import Link from 'next/link';
import Image from 'next/image'; // เพิ่มการ Import Image เข้ามา

const Footer = () => {
    return (
        <footer className="bg-[#0B1F3B] text-gray-300">
            {/* Content Section */}
            <div className="max-w-7xl mx-auto px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">

                {/* Logo & Description */}
                <div>
                    <Link href="/" className="flex items-center gap-2 mb-4">
                        <Image
                            src="/logo (1).png" // ตรวจสอบว่าชื่อไฟล์ใน public มีช่องว่างแบบนี้จริงๆ
                            alt="TourThaiHub Logo"
                            width={52}
                            height={42}
                            className="object-contain bg-white rounded-sm p-1" // เพิ่มพื้นหลังขาวเล็กน้อยเพื่อให้เห็นโลโก้ชัดบนพื้นเข้ม
                        />
                        <span className="text-white font-bold text-xl">TourThaiHub</span>
                    </Link>
                    <p className="text-sm leading-relaxed">
                        บริษัททัวร์ชั้นนำของประเทศไทย <br />
                        ให้บริการมากกว่า 15 ปี <br />
                    </p>
                </div>

                {/* Menu Links */}
                <div>
                    <h4 className="text-white font-semibold mb-4">เมนู</h4>
                    <ul className="space-y-2 text-sm">
                        <li><Link href="/" className="hover:text-white transition-colors">หน้าหลัก</Link></li>
                        <li><Link href="/about" className="hover:text-white transition-colors">เกี่ยวกับเรา</Link></li>
                        <li><Link href="/contact" className="hover:text-white transition-colors">ติดต่อเรา</Link></li>
                    </ul>
                </div>

                {/* Categories */}
                <div>
                    <h4 className="text-white font-semibold mb-4">หมวดหมู่</h4>
                    <ul className="space-y-2 text-sm">
                        <li><Link href="/tours?type=1day" className="hover:text-white transition-colors">ทริป 1 วัน</Link></li>
                        <li><Link href="/tours?type=package" className="hover:text-white transition-colors">แพ็กเกจทริป</Link></li>
                    </ul>
                </div>

                {/* Contact Information */}
                <div>
                    <h4 className="text-white font-semibold mb-4">ติดต่อ</h4>
                    <ul className="space-y-2 text-sm">
                        <li>📞 02-XXX-XXXX</li>
                        <li>✉️ info@tourthaihub.co.th</li>
                        <li>📍 ประเทศไทย</li>
                    </ul>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="border-t border-white/10">
                <div className="max-w-7xl mx-auto px-8 py-4 flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
                    <span>
                        Copyright © 2026 TourThaiHub. All Rights Reserved
                    </span>

                    {/* Social Media Icons */}
                    <div className="flex gap-3 mt-3 md:mt-0">
                        <Link href="#" className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white hover:opacity-80 transition-opacity">
                            f
                        </Link>
                        <Link href="#" className="w-8 h-8 bg-sky-400 rounded-full flex items-center justify-center text-white hover:opacity-80 transition-opacity">
                            t
                        </Link>
                        <Link href="#" className="w-8 h-8 bg-pink-500 rounded-full flex items-center justify-center text-white hover:opacity-80 transition-opacity">
                            i
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;