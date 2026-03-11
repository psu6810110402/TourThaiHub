"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { authApi } from "@/lib/api";
import {
  User,
  LogOut,
  Settings,
  ChevronDown,
  LayoutDashboard,
  Briefcase,
} from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "หน้าหลัก" },
  { href: "/about", label: "เกี่ยวกับเรา" },
  { href: "/contact", label: "ติดต่อเรา" },
  { href: "/wishlist", label: "รายการโปรด" },
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const { user, isAuthenticated, logout } = useAuthStore();
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error("Logout error", error);
    } finally {
      logout();
      setDropdownOpen(false);
      setMobileOpen(false);
      window.location.href = "/login";
    }
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on route change / resize
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 768) setMobileOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled
          ? "bg-white/95 backdrop-blur-sm border-b border-gray-200 shadow-sm"
          : "bg-transparent"
          }`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/logo (1).png"
              alt="TourThaiHub Logo"
              width={52}
              height={42}
              style={{ width: "auto", height: "42px" }}
              className="object-contain"
            />
            <span
              className={`font-bold text-xl transition-colors duration-300 ${scrolled ? "text-[#0B1F3B]" : "text-white"
                }`}
            >
              TourThaiHub
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-4 lg:gap-8">
            <ul className="flex items-center gap-4 lg:gap-8 font-medium">
              {NAV_LINKS.map((link) => (
                <li key={link.href} className="whitespace-nowrap">
                  <Link
                    href={link.href}
                    className={`transition-colors duration-200 hover:text-emerald-400 ${scrolled ? "text-gray-600" : "text-white/90"
                      }`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div
              className="flex items-center gap-4 border-l pl-4 lg:pl-6 border-gray-200/30 whitespace-nowrap relative"
              ref={dropdownRef}
            >
              {isAuthenticated && user ? (
                <div className="relative">
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-full transition-colors ${scrolled
                      ? "hover:bg-gray-100 text-gray-700"
                      : "hover:bg-white/10 text-white"
                      }`}
                  >
                    <div className="w-8 h-8 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-sm">
                      {user.firstName?.charAt(0) || "U"}
                    </div>
                    <span className="font-medium text-sm hidden lg:block">
                      {user.firstName}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${dropdownOpen ? "rotate-180" : ""}`}
                    />
                  </button>

                  {/* Desktop Dropdown */}
                  {dropdownOpen && (
                    <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 animate-in fade-in slide-in-from-top-2">
                      <div className="px-4 py-3 border-b border-gray-50 mb-1">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {user.firstName} {user.lastName}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {user.email}
                        </p>
                      </div>

                      <Link
                        href="/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-slate-50 transition-colors"
                      >
                        <User className="w-4 h-4 text-gray-400" /> ข้อมูลส่วนตัว
                      </Link>

                      <Link
                        href="/bookings"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-slate-50 transition-colors"
                      >
                        <Briefcase className="w-4 h-4 text-gray-400" /> การเดินทางของฉัน
                      </Link>

                      {user.role === "ADMIN" && (
                        <Link
                          href="/admin/bookings"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-slate-50 transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4 text-emerald-500" />{" "}
                          แผงควบคุมแอดมิน
                        </Link>
                      )}

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors text-left"
                      >
                        <LogOut className="w-4 h-4 text-red-500" /> ออกจากระบบ
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/login"
                  className="px-5 py-2 lg:px-6 lg:py-2.5 text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-full transition-all duration-300 shadow-md hover:shadow-lg"
                >
                  เข้าสู่ระบบ
                </Link>
              )}
            </div>
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className={`md:hidden flex flex-col items-center justify-center w-10 h-10 rounded-lg transition-colors ${scrolled ? "text-gray-700" : "text-white"
              }`}
            aria-label="Toggle menu"
          >
            <span
              className={`block w-5 h-0.5 rounded-full transition-all duration-300 ${scrolled ? "bg-gray-700" : "bg-white"
                } ${mobileOpen ? "rotate-45 translate-y-1.5" : ""}`}
            />
            <span
              className={`block w-5 h-0.5 rounded-full my-1 transition-all duration-300 ${scrolled ? "bg-gray-700" : "bg-white"
                } ${mobileOpen ? "opacity-0" : ""}`}
            />
            <span
              className={`block w-5 h-0.5 rounded-full transition-all duration-300 ${scrolled ? "bg-gray-700" : "bg-white"
                } ${mobileOpen ? "-rotate-45 -translate-y-1.5" : ""}`}
            />
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <div
        className={`fixed inset-0 z-40 md:hidden transition-all duration-300 ${mobileOpen
          ? "opacity-100 pointer-events-auto"
          : "opacity-0 pointer-events-none"
          }`}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />

        {/* Slide-in Panel */}
        <div
          className={`absolute top-0 right-0 w-72 h-full bg-white shadow-2xl transition-transform duration-300 ${mobileOpen ? "translate-x-0" : "translate-x-full"
            }`}
        >
          <div className="flex flex-col pt-20 px-6">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-4 text-gray-700 font-medium text-lg border-b border-gray-100 hover:text-emerald-600 transition-colors"
              >
                {link.label}
              </Link>
            ))}

            {/* Mobile Auth Menu */}
            <div className="mt-6 pt-6 border-t border-gray-100 flex flex-col gap-3">
              {isAuthenticated && user ? (
                <>
                  <div className="flex items-center gap-3 px-2 mb-4">
                    <div className="w-10 h-10 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-lg">
                      {user.firstName?.charAt(0) || "U"}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                  </div>

                  <Link
                    href="/profile"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 text-gray-700 bg-gray-50 rounded-xl font-medium"
                  >
                    <User className="w-5 h-5 text-gray-500" /> ข้อมูลส่วนตัว
                  </Link>

                  <Link
                    href="/bookings"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 text-gray-700 bg-gray-50 rounded-xl font-medium"
                  >
                    <Briefcase className="w-5 h-5 text-gray-500" /> การเดินทางของฉัน
                  </Link>

                  {user.role === "ADMIN" && (
                    <Link
                      href="/admin/bookings"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 text-emerald-700 bg-emerald-50 rounded-xl font-medium"
                    >
                      <LayoutDashboard className="w-5 h-5 text-emerald-600" />{" "}
                      แผงควบคุมแอดมิน
                    </Link>
                  )}

                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-3 text-red-600 bg-red-50 rounded-xl font-medium text-left"
                  >
                    <LogOut className="w-5 h-5 text-red-500" /> ออกจากระบบ
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="bg-emerald-500 text-white text-center py-3 rounded-xl font-bold hover:bg-emerald-600 transition-colors shadow-lg"
                >
                  เข้าสู่ระบบ
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;
