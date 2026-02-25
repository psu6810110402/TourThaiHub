"use client";

import React from "react";
import { ShieldCheck, Zap, Users, Banknote } from "lucide-react";

const HIGHLIGHTS = [
    {
        icon: <Banknote className="w-8 h-8 text-[#00A99D]" />,
        title: "ราคาคุ้มค่า",
        description: "ดีลที่ดีที่สุดจากพาร์ทเนอร์ทั่วไทย มั่นใจได้ในราคาที่ยุติธรรม"
    },
    {
        icon: <Users className="w-8 h-8 text-[#00A99D]" />,
        title: "ทีมมืออาชีพ",
        description: "ไกด์ผู้เชี่ยวชาญพร้อมดูแลคุณตลอดการเดินทางอย่างใกล้ชิด"
    },
    {
        icon: <Zap className="w-8 h-8 text-[#00A99D]" />,
        title: "จองง่าย",
        description: "ระบบจองที่รวดเร็วและปลอดภัย พร้อมยืนยันการจองทันที"
    },
    {
        icon: <ShieldCheck className="w-8 h-8 text-[#00A99D]" />,
        title: "ปลอดภัย",
        description: "มาตรฐานความปลอดภัยระดับสากล และประกันภัยการเดินทางครบวงจร"
    }
];

export default function ServiceHighlights() {
    return (
        <section className="py-20 bg-gray-50/50">
            <div className="max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
                    {HIGHLIGHTS.map((item, index) => (
                        <div key={index} className="flex flex-col items-center text-center group">
                            <div className="mb-6 p-5 bg-white rounded-3xl shadow-sm border border-gray-100 transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg group-hover:border-[#00A99D]/20">
                                {item.icon}
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">{item.title}</h3>
                            <p className="text-gray-500 text-sm leading-relaxed max-w-[240px]">
                                {item.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}