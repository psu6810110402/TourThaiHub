// frontend/src/components/layout/NotificationBell.tsx
'use client';

import { Bell, ShieldCheck, ShoppingCart, MessageSquare, Clock, CheckCircle2 } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function NotificationBell() {
    const [hasUnread, setHasUnread] = useState(true);
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Click outside handler
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Mock data for Admin Context
    const notifications = [
        { 
            id: 1, 
            type: 'BOOKING', 
            title: 'จองใหม่: BK-9281', 
            message: 'ลูกค้า คุณวิภาดา จองทัวร์หมู่เกาะสิมิลัน 4 ท่าน', 
            time: '2 นาทีที่แล้ว',
            unread: true,
            icon: ShoppingCart,
            color: 'bg-teal-500'
        },
        { 
            id: 2, 
            type: 'PAYMENT', 
            title: 'แจ้งโอนเงิน', 
            message: 'รหัสจอง BK-8820 ส่งหลักฐานการโอนเงินแล้ว กรุณาตรวจสอบ', 
            time: '12 นาทีที่แล้ว',
            unread: true,
            icon: ShieldCheck,
            color: 'bg-indigo-500'
        },
        { 
            id: 3, 
            type: 'MESSAGE', 
            title: 'ข้อความใหม่', 
            message: 'คุณสมศักดิ์ ถามเรื่องแพ็คเกจทัวร์เชียงใหม่ 3 วัน 2 คืน', 
            time: '1 ชั่วโมงที่แล้ว',
            unread: false,
            icon: MessageSquare,
            color: 'bg-amber-500'
        },
    ];

    return (
        <div className="relative" ref={dropdownRef}>
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                    setIsOpen(!isOpen);
                    if (hasUnread) setHasUnread(false);
                }}
                className={`p-2.5 rounded-2xl transition-all relative ${
                    isOpen 
                        ? 'bg-teal-50 text-teal-600 shadow-inner' 
                        : 'text-slate-500 hover:text-teal-600 hover:bg-slate-100'
                }`}
            >
                <Bell className="w-5 h-5" />
                {hasUnread && (
                    <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full shadow-sm animate-bounce" />
                )}
            </motion.button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 15, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 15, scale: 0.95 }}
                        className="absolute right-0 mt-4 w-[380px] bg-white/90 backdrop-blur-2xl rounded-[2.5rem] shadow-2xl border border-white/50 z-50 overflow-hidden"
                    >
                        {/* Header */}
                        <div className="p-6 pb-4 border-b border-slate-100/50 flex justify-between items-center">
                            <div>
                                <h3 className="text-lg font-black text-slate-900 tracking-tight">การแจ้งเตือน</h3>
                                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mt-0.5">
                                    คุณมี {notifications.filter(n => n.unread).length} รายการใหม่
                                </p>
                            </div>
                            <button className="text-[11px] font-black text-teal-600 hover:text-teal-700 bg-teal-50 px-3 py-1.5 rounded-full transition-colors uppercase tracking-tight">
                                อ่านทั้งหมด
                            </button>
                        </div>

                        {/* List */}
                        <div className="max-h-[420px] overflow-y-auto custom-scrollbar px-2 py-2">
                            {notifications.length > 0 ? (
                                notifications.map((notif) => (
                                    <div 
                                        key={notif.id} 
                                        onClick={() => {
                                            if (notif.type === 'BOOKING' || notif.type === 'PAYMENT') {
                                                window.location.href = '/admin/bookings';
                                            } else if (notif.type === 'MESSAGE') {
                                                window.location.href = '/admin/contacts';
                                            }
                                            setIsOpen(false);
                                        }}
                                        className={`p-4 rounded-3xl mb-1 flex gap-4 transition-all cursor-pointer group hover:bg-slate-50 relative ${
                                            notif.unread ? 'bg-teal-50/30' : ''
                                        }`}
                                    >
                                        <div className={`w-12 h-12 shrink-0 rounded-2xl ${notif.color} flex items-center justify-center text-white shadow-lg shadow-${notif.color.split('-')[1]}-200/50 group-hover:scale-110 transition-transform`}>
                                            <notif.icon className="w-6 h-6" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start mb-1">
                                                <h4 className={`text-sm font-black truncate pr-4 ${notif.unread ? 'text-slate-900' : 'text-slate-600'}`}>
                                                    {notif.title}
                                                </h4>
                                                {notif.unread && <div className="w-2 h-2 rounded-full bg-teal-500 mt-1.5 shrink-0" />}
                                            </div>
                                            <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                                                {notif.message}
                                            </p>
                                            <div className="flex items-center gap-1.5 mt-2 text-[10px] font-bold text-slate-400 uppercase tracking-tight">
                                                <Clock className="w-3 h-3" />
                                                {notif.time}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="py-20 flex flex-col items-center justify-center text-slate-300">
                                    <CheckCircle2 className="w-12 h-12 mb-3 opacity-20" />
                                    <p className="text-xs font-bold uppercase tracking-widest">ไม่มีแจ้งเตือนใหม่</p>
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="p-4 bg-slate-50/50 border-t border-slate-100/50">
                            <button 
                                onClick={() => window.location.href = '/admin/bookings'}
                                className="w-full py-3 bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all shadow-sm"
                            >
                                ดูแจ้งเตือนทั้งหมด
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
