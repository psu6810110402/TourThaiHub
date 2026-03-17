"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { AdminSidebar } from "@/components/layout/AdminSidebar";
import { AdminQuickSearch } from "@/components/layout/AdminQuickSearch";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { motion, AnimatePresence } from "framer-motion";
import { Menu } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, user, hydrate, isHydrating } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = (useState as any)(false);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  // Close sidebar on path change (mobile)
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [pathname]);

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
    <div className="flex min-h-screen bg-slate-50 font-sans selection:bg-teal-100 selection:text-teal-900 overflow-hidden">
      <AdminSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Modern Admin Header */}
        <header className="h-20 md:h-24 bg-white/70 backdrop-blur-xl border-b border-slate-200 sticky top-0 z-30 px-4 md:px-8 flex items-center justify-between shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
          <div className="flex items-center gap-4 flex-1">
            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-2.5 text-slate-500 hover:text-teal-600 hover:bg-teal-50 rounded-xl transition-all"
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="flex flex-col gap-1 items-start flex-1 min-w-0">
              {/* Breadcrumbs - Hidden on very small screens or abbreviated */}
              <div className="hidden sm:flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-slate-400 overflow-hidden whitespace-nowrap overflow-ellipsis">
                <span className="hover:text-teal-600 cursor-pointer shrink-0">ผู้ดูแลระบบ</span>
                {pathname.split('/').filter(Boolean).slice(1).map((part, i, arr) => {
                  const map: Record<string, string> = {
                    'dashboard': 'แดชบอร์ด',
                    'tours': 'จัดการทัวร์',
                    'bookings': 'การจอง',
                    'users': 'ผู้ใช้งาน',
                    'settings': 'ตั้งค่าระบบ',
                    'create': 'สร้างใหม่',
                    'edit': 'แก้ไข',
                    'promotions': 'โปรโมชั่น',
                    'contacts': 'ข้อความ',
                  };
                  return (
                    <div key={part} className="flex items-center gap-2 shrink-0">
                      <span className="text-slate-300">/</span>
                      <span className={cn(
                        "truncate max-w-[100px]",
                        i === arr.length - 1 ? "text-teal-600" : "hover:text-teal-600 cursor-pointer"
                      )}>
                        {map[part.toLowerCase()] || part.replace(/-/g, ' ')}
                      </span>
                    </div>
                  );
                })}
              </div>
              
              <div className="w-full max-w-md">
                <AdminQuickSearch />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-6 ml-4">
            <div className="hidden xs:block">
              <NotificationBell />
            </div>

            <div className="hidden md:block h-8 w-px bg-slate-200 mx-1" />

            <div className="flex items-center gap-3 pl-2">
              <div className="text-right hidden lg:block">
                <p className="text-xs font-black text-slate-900 leading-none mb-1">
                  {user?.firstName} {user?.lastName}
                </p>
                <div className="flex items-center justify-end gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest leading-none">
                    ออนไลน์
                  </p>
                </div>
              </div>
              <motion.div
                whileHover={{ scale: 1.05, rotate: 5 }}
                className="w-9 h-9 md:w-10 md:h-10 rounded-xl md:rounded-2xl bg-gradient-to-br from-teal-500 to-indigo-600 p-0.5 shadow-lg shadow-teal-500/10"
              >
                <div className="w-full h-full rounded-[10px] md:rounded-[14px] bg-white flex items-center justify-center text-teal-600 font-black text-[11px] md:text-xs uppercase">
                  {user?.firstName?.charAt(0) || "A"}
                </div>
              </motion.div>
            </div>
          </div>
        </header>

        {/* Content Area with Transition */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden bg-slate-50/50 custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="p-3 md:p-8 max-w-[1600px] mx-auto"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

