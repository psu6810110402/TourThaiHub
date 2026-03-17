/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Map,
  Users,
  CalendarCheck,
  Ticket,
  ScrollText,
  LogOut,
  ChevronLeft,
  MessageSquare,
  X,
} from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { authApi } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const adminRouteGroups = [
  {
    title: "ทั่วไป",
    routes: [
      { name: "แดชบอร์ด", href: "/admin/dashboard", icon: LayoutDashboard },
    ]
  },
  {
    title: "การจัดการ",
    routes: [
      { name: "การจอง", href: "/admin/bookings", icon: CalendarCheck },
      { name: "ทัวร์", href: "/admin/tours", icon: Map },
      { name: "ผู้ใช้งาน", href: "/admin/users", icon: Users },
      { name: "โปรโมชั่น", href: "/admin/promotions", icon: Ticket },
      { name: "ข้อความติดต่อ", href: "/admin/contacts", icon: MessageSquare },
    ]
  },
  {
    title: "ระบบ",
    routes: [
      { name: "บันทึกกิจกรรม", href: "/admin/settings", icon: ScrollText },
    ]
  }
];

export function AdminSidebar({ 
  isOpen, 
  onClose 
}: { 
  isOpen?: boolean; 
  onClose?: () => void;
}) {
  const pathname = usePathname();
  const logout = useAuthStore((state: any) => state.logout);
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error("Logout error", error);
    } finally {
      logout();
      router.push("/login");
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      <aside className={cn(
        "fixed md:relative z-50 flex flex-col min-h-screen bg-slate-900 text-slate-300 transition-transform duration-300 shadow-2xl overflow-hidden border-r border-slate-800",
        "w-72 lg:w-80", // Slightly wider for better readability
        isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        {/* Background Decorative Elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-20">
          <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-teal-500 rounded-full blur-[100px]" />
          <div className="absolute bottom-[-10%] left-[-10%] w-64 h-64 bg-indigo-500 rounded-full blur-[100px]" />
        </div>

        {/* Brand Header */}
        <div className="h-20 flex items-center justify-between px-6 border-b border-slate-800/50 bg-slate-950/20 backdrop-blur-md relative z-10">
          <Link href="/admin/dashboard" className="flex items-center gap-3 group" onClick={onClose}>
            <motion.div 
              whileHover={{ rotate: 15, scale: 1.1 }}
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-lg shadow-teal-500/20"
            >
              <Map className="w-6 h-6 text-white" />
            </motion.div>
            <div className="flex flex-col">
              <span className="text-xl font-black text-white tracking-tight leading-tight">
                TourThaiHub
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-teal-400">
                ADMIN PANEL
              </span>
            </div>
          </Link>

          {/* Close Button for Mobile */}
          <button 
            onClick={onClose}
            className="md:hidden p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6 px-4 space-y-8 overflow-y-auto relative z-10 custom-scrollbar">
          {adminRouteGroups.map((group) => (
            <div key={group.title} className="space-y-2">
              <h4 className="px-5 text-[10px] font-black text-slate-500 mb-3 opacity-90 uppercase tracking-[0.2em]">
                {group.title}
              </h4>
              <div className="space-y-1">
                {group.routes.map((route) => {
                  const isActive = pathname === route.href || pathname.startsWith(route.href + "/");

                  return (
                    <Link
                      key={route.name}
                      href={route.href}
                      onClick={onClose}
                      className={cn(
                        "relative flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all duration-300 group overflow-hidden",
                        isActive
                          ? "text-white bg-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] border border-white/5"
                          : "text-slate-400 hover:text-slate-100 hover:bg-white/5"
                      )}
                    >
                      {/* Active Highlight Bar */}
                      {isActive && (
                        <motion.div
                          layoutId="active-pill"
                          className="absolute left-0 w-1.5 h-6 bg-gradient-to-b from-teal-400 to-teal-600 rounded-r-full shadow-[0_0_10px_rgba(45,212,191,0.5)]"
                          transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        />
                      )}

                      <route.icon
                        className={cn(
                          "w-5 h-5 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6",
                          isActive ? "text-teal-400" : "text-slate-500 group-hover:text-slate-300"
                        )}
                      />
                      <span className="relative z-10">{route.name}</span>

                      {/* Hover Glow Effect */}
                      <div className="absolute inset-0 bg-gradient-to-r from-teal-500/0 via-teal-500/5 to-teal-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* User Footer Section */}
        <div className="p-6 border-t border-slate-800/50 bg-slate-950/20 backdrop-blur-md relative z-10 space-y-3">
          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-xl transition-all group"
          >
            <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center group-hover:bg-slate-700 transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </div>
            หน้าหลักเว็บไซต์
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition-all group"
          >
            <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center group-hover:bg-red-500/20 transition-colors">
              <LogOut className="w-4 h-4" />
            </div>
            ออกจากระบบ
          </button>
        </div>
      </aside>
    </>
  );
}

