"use client";

import React from "react";
import { motion } from "framer-motion";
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
        <section className="py-12 bg-white">
            <div className="max-w-7xl mx-auto px-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    viewport={{ once: true }}
                    className="text-center mb-16"
                >
                    <span className="text-[#00A99D] font-black text-xs uppercase tracking-[0.3em] mb-3 block">Why Choose Us</span>
                    <h2 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight">ทำไมถึงต้องเป็น <span className="text-[#00A99D]">TOUR THAI HUB</span></h2>
                    <div className="w-20 h-1 bg-[#00A99D] mx-auto mt-4 rounded-full" />
                </motion.div>

                <div className="flex flex-nowrap md:grid md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12 overflow-x-auto md:overflow-x-visible pb-8 md:pb-0 snap-x scrollbar-hide">
                    {HIGHLIGHTS.map((item, index) => (
                        <div key={index} className="flex flex-col items-center text-center group min-w-[280px] md:min-w-0 snap-center">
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