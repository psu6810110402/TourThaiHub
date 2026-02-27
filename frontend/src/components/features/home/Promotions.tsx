"use client";

import React, { useState } from "react";
import { Tag, Calendar, Copy, CheckCircle2 } from "lucide-react";

// Mock Data (รอเชื่อมต่อ GET /api/promotions ตามแผน Day 1-2)
const MOCK_PROMOS = [
    { id: 1, code: "SUMMER20", discount: "20%", description: "ส่วนลดรับซัมเมอร์สำหรับทัวร์ทะเล", expiry: "31 มี.ค. 67" },
    { id: 2, code: "THAIHUBNEW", discount: "500฿", description: "ส่วนลดสำหรับลูกค้าใหม่จองครั้งแรก", expiry: "ไม่มีวันหมดอายุ" },
];

export default function CurrentPromotions() {
    const [promos] = useState(MOCK_PROMOS);
    const [copiedCode, setCopiedCode] = useState<string | null>(null);

    const copyToClipboard = (code: string) => {
        navigator.clipboard.writeText(code);
        setCopiedCode(code);
        setTimeout(() => setCopiedCode(null), 2000);
    };

    return (
        <section className="py-12 px-6 max-w-7xl mx-auto w-full">
            <div className="flex items-center gap-3 mb-8">
                <div className="bg-[#00A99D]/10 p-2 rounded-lg">
                    <Tag className="w-5 h-5 text-[#00A99D]" />
                </div>
                <h2 className="text-2xl font-black text-gray-900">โปรโมชันปัจจุบัน</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {promos.map((promo) => (
                    <div key={promo.id} className="relative group overflow-hidden bg-white border border-dashed border-gray-200 rounded-3xl p-6 transition-all hover:border-[#00A99D] hover:shadow-xl hover:shadow-[#00A99D]/5">
                        {/* ตกแต่งพื้นหลังด้วยวงกลมจางๆ */}
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#00A99D]/5 rounded-full group-hover:bg-[#00A99D]/10 transition-colors"></div>

                        <div className="relative z-10">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <span className="text-3xl font-black text-[#00A99D]">{promo.discount}</span>
                                    <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mt-1">Discount OFF</p>
                                </div>
                                <div className="bg-gray-50 px-3 py-1 rounded-full flex items-center gap-1.5 text-[10px] font-bold text-gray-400">
                                    <Calendar className="w-3 h-3" /> {promo.expiry}
                                </div>
                            </div>

                            <p className="text-gray-600 text-sm font-medium mb-6 leading-relaxed">
                                {promo.description}
                            </p>

                            <div className="flex items-center justify-between bg-gray-50 p-2 rounded-2xl border border-gray-100 group-hover:bg-white group-hover:border-[#00A99D]/30 transition-all">
                                <code className="pl-3 font-black text-gray-800 tracking-widest">{promo.code}</code>
                                <button
                                    onClick={() => copyToClipboard(promo.code)}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs transition-all ${copiedCode === promo.code
                                            ? "bg-green-500 text-white"
                                            : "bg-[#1E293B] text-white hover:bg-black"
                                        }`}
                                >
                                    {copiedCode === promo.code ? (
                                        <><CheckCircle2 className="w-3.5 h-3.5" /> คัดลอกแล้ว</>
                                    ) : (
                                        <><Copy className="w-3.5 h-3.5" /> คัดลอกโค้ด</>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}