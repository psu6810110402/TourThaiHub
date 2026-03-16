// frontend/src/components/layout/AdminQuickSearch.tsx
'use client';

import { Search, Map, CalendarCheck, Users, Ticket, MessageSquare, LayoutDashboard, ArrowRight } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

const QUICK_LINKS = [
    { name: 'แดชบอร์ดภาพรวม', href: '/admin/dashboard', icon: LayoutDashboard, category: 'เมนูหลัก' },
    { name: 'รายการการจองวันนี้', href: '/admin/bookings', icon: CalendarCheck, category: 'เมนูหลัก' },
    { name: 'เพิ่มทัวร์ใหม่', href: '/admin/tours/create', icon: Map, category: 'การจัดการ' },
    { name: 'จัดการโปรโมชั่น', href: '/admin/promotions', icon: Ticket, category: 'การจัดการ' },
    { name: 'รายชื่อลูกค้า', href: '/admin/users', icon: Users, category: 'บุคคล' },
    { name: 'ข้อความเข้า', href: '/admin/contacts', icon: MessageSquare, category: 'ระบบ' },
];

export function AdminQuickSearch() {
    const [query, setQuery] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const router = useRouter();
    const searchRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const filteredLinks = query.trim() === '' 
        ? QUICK_LINKS.slice(0, 4) 
        : QUICK_LINKS.filter(link => 
            link.name.toLowerCase().includes(query.toLowerCase()) ||
            link.category.toLowerCase().includes(query.toLowerCase())
        );

    const handleSelect = (href: string) => {
        router.push(href);
        setIsOpen(false);
        setQuery('');
    };

    return (
        <div className="relative max-w-md w-full group" ref={searchRef}>
            <div className={`relative transition-all duration-300 ${isOpen ? 'z-50' : ''}`}>
                <Search className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${isOpen ? 'text-teal-500' : 'text-slate-400 group-hover:text-teal-500'}`} />
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => setIsOpen(true)}
                    placeholder="ค้นหาด่วน (ชื่อหน้า หรือ เมนู)..."
                    className={`w-full pl-11 pr-4 py-2.5 bg-slate-100/50 border-transparent border focus:bg-white focus:ring-4 focus:ring-teal-500/5 focus:border-teal-500/30 rounded-[1.25rem] text-xs font-bold transition-all placeholder:text-slate-400 outline-none ${isOpen ? 'shadow-xl bg-white border-teal-500/20' : ''}`}
                />
            </div>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.98 }}
                        className="absolute top-full left-0 right-0 mt-3 bg-white/95 backdrop-blur-xl rounded-[2rem] shadow-2xl border border-slate-100 overflow-hidden z-40"
                    >
                        <div className="p-2">
                            {filteredLinks.length > 0 ? (
                                <div className="space-y-1">
                                    <div className="px-4 py-2 text-[10px] uppercase font-black text-slate-400 tracking-[0.2em]">
                                        {query ? 'ผลการค้นหา' : 'ทางลัดยอดนิยม'}
                                    </div>
                                    {filteredLinks.map((link) => (
                                        <button
                                            key={link.name}
                                            onClick={() => handleSelect(link.href)}
                                            className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-teal-50 group/item transition-all"
                                        >
                                            <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover/item:bg-teal-500 group-hover/item:text-white transition-all">
                                                <link.icon className="w-5 h-5" />
                                            </div>
                                            <div className="flex-1 text-left">
                                                <p className="text-xs font-black text-slate-700 group-hover/item:text-teal-900 leading-none">
                                                    {link.name}
                                                </p>
                                                <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wider">
                                                    {link.category}
                                                </p>
                                            </div>
                                            <ArrowRight className="w-4 h-4 text-slate-300 opacity-0 group-hover/item:opacity-100 transition-all -translate-x-2 group-hover/item:translate-x-0" />
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-8 text-center">
                                    <p className="text-sm font-bold text-slate-400">ไม่พบเมนูที่คุณต้องการ...</p>
                                    <p className="text-[10px] text-slate-300 mt-1 font-medium">ลองค้นด้วยคำอื่น เช่น "ทัวร์", "จอง", "ผู้ใช้"</p>
                                </div>
                            )}
                        </div>
                        
                        <div className="p-3 bg-slate-50 border-t border-slate-100 flex justify-center">
                            <p className="text-[10px] font-bold text-slate-400 tracking-wider">
                                กดปุ่มลัด <kbd className="bg-white px-1.5 py-0.5 rounded border border-slate-200 shadow-sm mx-1">ESC</kbd> เพื่อปิด
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
