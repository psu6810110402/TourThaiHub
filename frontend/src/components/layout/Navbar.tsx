import React from "react";
import Link from "next/link";
import Image from "next/image"; // ย้ายมาไว้ด้านบนสุดจุดเดียว

const Navbar = () => {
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
            <li>
              <Link
                href="/"
                className="hover:text-emerald-600 transition-colors"
              >
                หน้าหลัก
              </Link>
            </li>
            <li>
              <Link
                href="/about"
                className="hover:text-emerald-600 transition-colors"
              >
                เกี่ยวกับเรา
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="hover:text-emerald-600 transition-colors"
              >
                ติดต่อเรา
              </Link>
            </li>
          </ul>

          <div className="flex items-center gap-4 border-l pl-6">
            <Link
              href="/login"
              className="bg-emerald-500 text-white px-5 py-2 rounded-lg font-medium hover:bg-emerald-600 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
            >
              เข้าสู่ระบบ
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
