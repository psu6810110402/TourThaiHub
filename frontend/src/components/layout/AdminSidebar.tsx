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
} from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { authApi } from "@/lib/api";

const adminRoutes = [
  { name: "การจอง", href: "/admin/bookings", icon: CalendarCheck },
  { name: "แดชบอร์ด", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "ทัวร์", href: "/admin/tours", icon: Map },
  { name: "ผู้ใช้งาน", href: "/admin/users", icon: Users },
  { name: "โปรโมชั่น", href: "/admin/promotions", icon: Ticket },
  { name: "บันทึกกิจกรรม", href: "/admin/settings", icon: ScrollText },
  { name: "ข้อความติดต่อ", href: "/admin/contacts", icon: MessageSquare },
];

export function AdminSidebar() {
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
    <aside className="w-64 bg-slate-900 flex flex-col min-h-screen text-slate-300 transition-all duration-300 fixed md:relative z-20">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-slate-800 bg-slate-950/50">
        <div className="text-xl font-black text-white tracking-tight flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center">
            <Map className="w-5 h-5 text-white" />
          </div>
          TourThaiHub
          <span className="text-[10px] uppercase font-bold tracking-widest text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded-full ml-1">
            Admin
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
        {adminRoutes.map((route) => {
          const isActive = pathname.startsWith(route.href);

          return (
            <Link
              key={route.name}
              href={route.href}
              className={`
                flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group
                ${
                  isActive
                    ? "bg-teal-500/10 text-teal-400"
                    : "hover:bg-slate-800 hover:text-white"
                }
              `}
            >
              <route.icon
                className={`w-5 h-5 transition-colors ${isActive ? "text-teal-400" : "text-slate-500 group-hover:text-slate-300"}`}
              />
              {route.name}

              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-teal-400 shadow-[0_0_8px_rgba(45,212,191,0.8)]" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer User Area */}
      <div className="p-4 border-t border-slate-800 bg-slate-900">
        <Link
          href="/"
          className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors mb-2"
        >
          <ChevronLeft className="w-5 h-5 text-slate-500" />
          กลับสู่เว็บไซต์
        </Link>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
        >
          <LogOut className="w-5 h-5" />
          ออกจากระบบ
        </button>
      </div>
    </aside>
  );
}
