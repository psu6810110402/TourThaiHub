import React from "react";
import Link from "next/link";
import Image from "next/image"; // เพิ่มการ Import Image เข้ามา

const Footer = () => {
  return (
    <footer className="bg-[#0B1F3B] text-gray-300">
      {/* Content Section */}
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-10 md:py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 lg:gap-10">
        {/* Logo & Description */}
        <div className="sm:col-span-2 lg:col-span-1 mb-2 md:mb-0">
          <Link href="/" className="flex items-center gap-2 mb-4 w-fit">
            <div className="bg-white/10 p-1.5 rounded-lg backdrop-blur-sm border border-white/20">
              <Image
                src="/logo (1).png"
                alt="TourThaiHub Logo"
                width={48}
                height={38}
                className="object-contain"
              />
            </div>
            <span className="text-white font-bold text-2xl tracking-tight">
              TourThaiHub
            </span>
          </Link>
          <p className="text-sm leading-relaxed text-gray-400">
            บริษัททัวร์ชั้นนำของประเทศไทย <br />
            ให้บริการมากกว่า 15 ปี <br />
          </p>
        </div>

        {/* Menu Links */}
        <div>
          <h4 className="text-white font-semibold text-base mb-3 md:mb-4">
            เมนู
          </h4>
          <ul className="space-y-2 md:space-y-3 text-sm text-gray-400">
            <li>
              <Link href="/" className="hover:text-white transition-colors">
                หน้าหลัก
              </Link>
            </li>
            <li>
              <Link
                href="/about"
                className="hover:text-white transition-colors"
              >
                เกี่ยวกับเรา
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="hover:text-white transition-colors"
              >
                ติดต่อเรา
              </Link>
            </li>
          </ul>
        </div>

        {/* Categories */}
        <div>
          <h4 className="text-white font-semibold text-base mb-3 md:mb-4">
            หมวดหมู่
          </h4>
          <ul className="space-y-2 md:space-y-3 text-sm text-gray-400">
            <li>
              <Link
                href="/tours?type=1day"
                className="hover:text-white transition-colors"
              >
                ทริป 1 วัน
              </Link>
            </li>
            <li>
              <Link
                href="/tours?type=package"
                className="hover:text-white transition-colors"
              >
                แพ็กเกจทริป
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact Information */}
        <div>
          <h4 className="text-white font-semibold text-base mb-3 md:mb-4">
            ติดต่อ
          </h4>
          <ul className="space-y-2 md:space-y-3 text-sm text-gray-400">
            <li className="flex gap-2.5 items-center">
              <span>📞</span> <span>02-XXX-XXXX</span>
            </li>
            <li className="flex gap-2.5 items-center">
              <span>✉️</span> <span>info@tourthaihub.co.th</span>
            </li>
            <li className="flex gap-2.5 items-center">
              <span>📍</span> <span>ประเทศไทย</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 md:px-8 py-6 flex flex-col items-center md:flex-row md:justify-between text-sm text-gray-400 gap-4 text-center md:text-left">
          <span>Copyright © 2026 TourThaiHub. All Rights Reserved</span>

          {/* Social Media Icons */}
          <div className="flex gap-3">
            <Link
              href="#"
              className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white hover:opacity-80 transition-opacity"
            >
              <span className="font-bold">f</span>
            </Link>
            <Link
              href="#"
              className="w-8 h-8 bg-sky-400 rounded-full flex items-center justify-center text-white hover:opacity-80 transition-opacity"
            >
              <span className="font-bold">X</span>
            </Link>
            <Link
              href="#"
              className="w-8 h-8 bg-pink-500 rounded-full flex items-center justify-center text-white hover:opacity-80 transition-opacity"
            >
              <span className="font-bold">IG</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
