// frontend/src/components/layout/NotificationBell.tsx
'use client';

import { Bell } from 'lucide-react';
import { useState } from 'react';

export function NotificationBell() {
    const [hasUnread, setHasUnread] = useState(true);
    const [isOpen, setIsOpen] = useState(false);

    // ข้อมูลจำลองสำหรับการสาธิต
    const notifications = [
        { id: 1, title: 'การจองสำเร็จ', message: 'กรุณาชำระเงินภายใน 15 นาที', time: '10 นาทีที่แล้ว' },
        { id: 2, title: 'อัปเดตสถานะแพ็กเกจ', message: 'ที่นั่งใกล้จะเต็มแล้วสำหรับทัวร์ดอยอินทนนท์', time: '1 ชั่วโมงที่แล้ว' }
    ];

    return (
        <div className="relative">
            <button
                onClick={() => {
                    setIsOpen(!isOpen);
                    if (hasUnread) setHasUnread(false);
                }}
                className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors relative"
            >
                <Bell size={24} />
                {hasUnread && (
                    <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-100 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
                    <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                        <h3 className="font-bold text-gray-800">การแจ้งเตือน</h3>
                        <span className="text-xs text-blue-600 cursor-pointer hover:underline">อ่านทั้งหมด</span>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                        {notifications.map((notif) => (
                            <div key={notif.id} className="p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer">
                                <h4 className="font-bold text-sm text-gray-800 mb-1">{notif.title}</h4>
                                <p className="text-sm text-gray-600 mb-2">{notif.message}</p>
                                <div className="text-xs text-gray-400">{notif.time}</div>
                            </div>
                        ))}
                    </div>
                    <div className="p-3 text-center border-t border-gray-100 bg-gray-50">
                        <button className="text-sm font-medium text-blue-600 hover:underline">
                            ดูการแจ้งเตือนทั้งหมด
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
