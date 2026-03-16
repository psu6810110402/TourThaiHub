"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { AdminSidebar } from "@/components/layout/AdminSidebar";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Bell, Menu } from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, user, hydrate, isHydrating } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (isHydrating) return;

    if (!isAuthenticated) {
      router.push("/login");
    } else if (user?.role !== "ADMIN") {
      router.push("/");
    } else if (user?.status === "INCOMPLETE") {
      router.push("/complete-profile");
    }
  }, [isAuthenticated, user, router, isHydrating]);

  if (isHydrating || (!isAuthenticated && !user)) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-6"
        >
          <div className="relative">
            <div className="w-16 h-16 border-4 border-teal-500/20 rounded-full animate-spin border-t-teal-500" />
            <motion.div
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <div className="w-2 h-2 bg-teal-400 rounded-full shadow-[0_0_10px_rgba(45,212,191,0.8)]" />
            </motion.div>
          </div>
          <p className="text-teal-400 font-bold tracking-[0.2em] text-xs uppercase animate-pulse">
            กำลังตรวจสอบสิทธิ์...
          </p>
        </motion.div>
      </div>
    );
  }

  if (user?.role !== "ADMIN" || user?.status === "INCOMPLETE") return null;

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans selection:bg-teal-100 selection:text-teal-900">
      <AdminSidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Modern Admin Header */}
        <header className="h-24 bg-white/70 backdrop-blur-xl border-b border-slate-200 sticky top-0 z-30 px-8 flex items-center justify-between shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
          <div className="flex flex-col gap-1 items-start flex-1">
            {/* Breadcrumbs */}
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
              <span className="hover:text-teal-600 cursor-pointer">ผู้ดูแลระบบ</span>
              {pathname.split('/').filter(Boolean).slice(1).map((part, i, arr) => {
                const map: Record<string, string> = {
                  'dashboard': 'แดชบอร์ด',
                  'tours': 'จัดการทัวร์',
                  'bookings': 'การจอง',
                  'users': 'ผู้ใช้งาน',
                  'settings': 'ตั้งค่าระบบ',
                  'create': 'สร้างใหม่',
                  'edit': 'แก้ไข',
                };
                return (
                  <div key={part} className="flex items-center gap-2">
                    <span className="text-slate-300">/</span>
                    <span className={i === arr.length - 1 ? "text-teal-600" : "hover:text-teal-600 cursor-pointer"}>
                      {map[part.toLowerCase()] || part.replace(/-/g, ' ')}
                    </span>
                  </div>
                );
              })}
            </div>
            
            <div className="relative max-w-md w-full hidden md:block group mt-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 group-focus-within:text-teal-500 transition-colors" />
              <input
                type="text"
                placeholder="ค้นหาด่วน (⌘ + K)..."
                className="w-full pl-10 pr-4 py-2 bg-slate-100/50 border-transparent border focus:bg-white focus:ring-4 focus:ring-teal-500/5 focus:border-teal-500/30 rounded-xl text-xs font-bold transition-all placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="flex items-center gap-6">
            <button className="relative p-2 text-slate-500 hover:text-teal-600 hover:bg-teal-50 rounded-xl transition-all">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
            </button>

            <div className="h-8 w-px bg-slate-200 mx-1" />

            <div className="flex items-center gap-3 pl-2">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-black text-slate-900 leading-none mb-1">
                  {user?.firstName} {user?.lastName}
                </p>
                <div className="flex items-center justify-end gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">
                    ออนไลน์
                  </p>
                </div>
              </div>
              <motion.div
                whileHover={{ scale: 1.05, rotate: 5 }}
                className="w-10 h-10 rounded-2xl bg-gradient-to-br from-teal-500 to-indigo-600 p-0.5 shadow-xl shadow-teal-500/20"
              >
                <div className="w-full h-full rounded-[14px] bg-white flex items-center justify-center text-teal-600 font-black text-xs uppercase">
                  {user?.firstName?.charAt(0) || "A"}
                </div>
              </motion.div>
            </div>
          </div>
        </header>

        {/* Content Area with Transition */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden bg-slate-50/50">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="p-8 max-w-[1600px] mx-auto"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

