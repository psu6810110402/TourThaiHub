"use client";

import React, { useState } from "react";
import { Filter, ChevronDown, Tag, Map, Banknote } from "lucide-react";

export default function QuickSearch() {
    const [category, setCategory] = useState("");
    const [region, setRegion] = useState("");
    const [priceRange, setPriceRange] = useState("");

    const categories = ["ทะเล", "ภูเขา", "วัด/ประวัติศาสตร์", "เมือง", "ล่องแก่ง", "แคมป์ปิ้ง", "คาเฟ่", "สวนสนุก"];
    const regions = ["ภาคเหนือ", "ภาคกลาง", "ภาคใต้", "ภาคอีสาน"];
    const prices = ["0 - 1,000", "1,001 - 3,000", "3,001 - 5,000", "5,000+"];

    return (
        <section className="w-full py-16 bg-white">
            <div className="max-w-6xl mx-auto px-4">
                <div className="flex items-center gap-2 mb-8 text-gray-800">
                    <div className="bg-[#00A99D]/10 p-2 rounded-lg">
                        <Filter className="w-5 h-5 text-[#00A99D]" />
                    </div>
                    <h2 className="text-2xl font-bold">Quick Search</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* กรองประเภท */}
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-500 flex items-center gap-2 uppercase tracking-wider">
                            <Tag className="w-4 h-4" /> Category
                        </label>
                        <div className="relative">
                            <select
                                className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl appearance-none focus:ring-2 focus:ring-[#00A99D] outline-none shadow-sm transition-all"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                            >
                                <option value="">ประเภททั้งหมด</option>
                                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                        </div>
                    </div>

                    {/* กรองภาค */}
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-500 flex items-center gap-2 uppercase tracking-wider">
                            <Map className="w-4 h-4" /> Region
                        </label>
                        <div className="relative">
                            <select
                                className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl appearance-none focus:ring-2 focus:ring-[#00A99D] outline-none shadow-sm transition-all"
                                value={region}
                                onChange={(e) => setRegion(e.target.value)}
                            >
                                <option value="">ทุกภูมิภาค</option>
                                {regions.map(reg => <option key={reg} value={reg}>{reg}</option>)}
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                        </div>
                    </div>

                    {/* กรองราคา */}
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-500 flex items-center gap-2 uppercase tracking-wider">
                            <Banknote className="w-4 h-4" /> Budget
                        </label>
                        <div className="relative">
                            <select
                                className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl appearance-none focus:ring-2 focus:ring-[#00A99D] outline-none shadow-sm transition-all"
                                value={priceRange}
                                onChange={(e) => setPriceRange(e.target.value)}
                            >
                                <option value="">ช่วงราคา</option>
                                {prices.map(p => <option key={p} value={p}>{p} บาท</option>)}
                            </select>
                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}