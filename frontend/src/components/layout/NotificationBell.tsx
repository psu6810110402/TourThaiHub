// frontend/src/components/layout/NotificationBell.tsx
'use client';

import { Bell, ShieldCheck, ShoppingCart, MessageSquare, Clock, CheckCircle2, Loader2 } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '@/lib/admin.api';
import { formatDistanceToNow } from 'date-fns';
import { th } from 'date-fns/locale';

export function NotificationBell() {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const { data: notifications = [], isLoading, refetch } = useQuery({
        queryKey: ['admin', 'notifications'],
        queryFn: () => adminApi.getNotifications(),
        refetchInterval: 30000, // Refetch every 30 seconds
    });

    const hasUnread = notifications.length > 0;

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

    const getIcon = (type: string) => {
        switch (type) {
            case 'BOOKING': return ShoppingCart;
            case 'PAYMENT': return ShieldCheck;
            case 'MESSAGE': return MessageSquare;
            default: return Bell;
        }
    };

    const getColor = (type: string) => {
        switch (type) {
            case 'BOOKING': return 'bg-teal-500';
            case 'PAYMENT': return 'bg-indigo-500';
            case 'MESSAGE': return 'bg-amber-500';
            default: return 'bg-slate-500';
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                    setIsOpen(!isOpen);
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
                                    คุณมี {notifications.length} รายการใหม่
                                </p>
                            </div>
                            <button 
                                onClick={() => refetch()}
                                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                            >
                                <Loader2 className={`w-4 h-4 text-slate-400 ${isLoading ? 'animate-spin' : ''}`} />
                            </button>
                        </div>

                        {/* List */}
                        <div className="max-h-[420px] overflow-y-auto custom-scrollbar px-2 py-2">
                            {notifications.length > 0 ? (
                                notifications.map((notif: any) => {
                                    const Icon = getIcon(notif.type);
                                    const colorClass = getColor(notif.type);
                                    return (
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
                                            <div className={`w-12 h-12 shrink-0 rounded-2xl ${colorClass} flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform`}>
                                                <Icon className="w-6 h-6" />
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
                                                    {formatDistanceToNow(new Date(notif.time), { addSuffix: true, locale: th })}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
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
