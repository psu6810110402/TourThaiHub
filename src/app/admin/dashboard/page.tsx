import React from 'react';
import Link from 'next/link';
import { LayoutDashboard, Users, Map, Settings, LogOut, Bell, Search } from 'lucide-react';

export default function AdminDashboard() {
    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden">

            {/* ---------------- Sidebar (เมนูด้านข้าง) ---------------- */}
            <aside className="w-64 bg-[#0B1F3B] text-white flex-col hidden lg:flex">
                <div className="h-20 flex items-center justify-center border-b border-gray-700/50">
                    <h1 className="text-xl font-bold text-white tracking-wide">
                        Tour Thai Hub <span className="text-[#17C671]">Admin</span>
                    </h1>
                </div>

                <nav className="flex-1 p-4 space-y-2 overflow-y-auto mt-4">
                    <Link href="/admin" className="flex items-center gap-3 px-4 py-3 bg-[#17C671] text-white rounded-xl transition shadow-md">
                        <LayoutDashboard size={20} />
                        <span className="font-medium">ภาพรวม (Dashboard)</span>
                    </Link>
                    <Link href="/admin/users" className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:bg-gray-800 hover:text-white rounded-xl transition">
                        <Users size={20} />
                        <span className="font-medium">จัดการผู้ใช้งาน</span>
                    </Link>
                    <Link href="/admin/tours" className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:bg-gray-800 hover:text-white rounded-xl transition">
                        <Map size={20} />
                        <span className="font-medium">จัดการแพ็กเกจทัวร์</span>
                    </Link>
                    <Link href="/admin/settings" className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:bg-gray-800 hover:text-white rounded-xl transition">
                        <Settings size={20} />
                        <span className="font-medium">ตั้งค่าระบบ</span>
                    </Link>
                </nav>

                <div className="p-4 border-t border-gray-700/50">
                    <button className="flex items-center gap-3 px-4 py-3 w-full text-red-400 hover:bg-red-500/10 hover:text-red-400 rounded-xl transition">
                        <LogOut size={20} />
                        <span className="font-medium">ออกจากระบบ</span>
                    </button>
                </div>
            </aside>

            {/* ---------------- Main Content (พื้นที่เนื้อหาด้านขวา) ---------------- */}
            <div className="flex-1 flex flex-col overflow-hidden">

                {/* Top Header (แถบด้านบน) */}
                <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-8 z-10">
                    {/* ช่องค้นหา */}
                    <div className="flex items-center bg-gray-100 rounded-full px-4 py-2.5 w-96 border border-gray-200 focus-within:border-[#17C671] focus-within:ring-1 focus-within:ring-[#17C671] transition">
                        <Search className="text-gray-400 w-5 h-5" />
                        <input type="text" placeholder="ค้นหาข้อมูลผู้ใช้, ทัวร์..." className="bg-transparent border-none focus:outline-none ml-3 w-full text-sm text-gray-700" />
                    </div>

                    {/* ข้อมูลโปรไฟล์แอดมิน */}
                    <div className="flex items-center gap-6">
                        <button className="relative text-gray-500 hover:text-[#17C671] transition">
                            <Bell className="w-6 h-6" />
                            <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
                        </button>
                        <div className="flex items-center gap-3 border-l pl-6 border-gray-200">
                            <div className="w-10 h-10 rounded-full bg-[#17C671] flex items-center justify-center text-white font-bold shadow-sm">
                                A
                            </div>
                            <div className="hidden sm:block">
                                <p className="text-sm font-bold text-gray-800">Admin User</p>
                                <p className="text-xs text-gray-500">Super Admin</p>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Dashboard เนื้อหากลางจอ */}
                <main className="flex-1 overflow-y-auto p-8 bg-gray-50/50">
                    <h2 className="text-2xl font-bold text-gray-800 mb-6">ภาพรวมระบบ (Overview)</h2>

                    {/* การ์ดสรุปข้อมูล (Stats Cards) */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex items-center gap-5 hover:shadow-md transition">
                            <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-500">
                                <Users size={28} />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 font-medium mb-1">ผู้ใช้งานทั้งหมด</p>
                                <h3 className="text-3xl font-extrabold text-gray-800">1,248</h3>
                            </div>
                        </div>
                        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex items-center gap-5 hover:shadow-md transition">
                            <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center text-[#17C671]">
                                <Map size={28} />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 font-medium mb-1">แพ็กเกจทัวร์ที่เปิดอยู่</p>
                                <h3 className="text-3xl font-extrabold text-gray-800">45</h3>
                            </div>
                        </div>
                        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex items-center gap-5 hover:shadow-md transition">
                            <div className="w-14 h-14 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-500">
                                <LayoutDashboard size={28} />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 font-medium mb-1">ยอดจองเดือนนี้</p>
                                <h3 className="text-3xl font-extrabold text-gray-800">156</h3>
                            </div>
                        </div>
                    </div>

                    {/* พื้นที่สำหรับตารางข้อมูลล่าสุด */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 min-h-[400px]">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-gray-800">การจองล่าสุด</h3>
                            <button className="text-sm text-[#17C671] font-medium hover:underline">ดูทั้งหมด</button>
                        </div>
                        <div className="flex flex-col items-center justify-center h-64 text-gray-400 border-2 border-dashed border-gray-100 rounded-xl bg-gray-50/50">
                            <LayoutDashboard className="w-12 h-12 mb-3 text-gray-300" />
                            <p>พื้นที่สำหรับใส่ตารางแสดงข้อมูล (Table Data)</p>
                        </div>
                    </div>
                </main>
            </div>

        </div>
    );
}