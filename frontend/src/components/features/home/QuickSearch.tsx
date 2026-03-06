"use client";

import React, { useState } from "react";
import {
  Filter,
  ChevronDown,
  Tag,
  Map,
  Banknote,
  MapPin,
  Search,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  THAI_PROVINCES,
  REGIONS,
  getRegionByProvince,
} from "@/lib/thai-provinces";

export default function QuickSearch() {
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState("");
  const [region, setRegion] = useState("");
  const [province, setProvince] = useState("");
  const [priceRange, setPriceRange] = useState("");
  const router = useRouter();

  const types = ["ทริป 1 วัน", "ทริปแพ็คเกจ"];
  const prices = [
    "0 - 1,000",
    "1,001 - 3,000",
    "3,001 - 5,000",
    "มากกว่า 5,000",
  ];

  // Auto-select region when province changes
  const handleProvinceChange = (value: string) => {
    setProvince(value);
    if (value) {
      const autoRegion = getRegionByProvince(value);
      if (autoRegion) setRegion(autoRegion);
    }
  };

  // Filter provinces by selected region
  const filteredProvinces = region
    ? THAI_PROVINCES.filter((p) => p.region === region)
    : THAI_PROVINCES;

  // Search Submission
  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.set("search", searchQuery);
    if (category)
      params.set("type", category === "ทริป 1 วัน" ? "ONE_DAY" : "PACKAGE");
    if (region) params.set("region", region);
    if (province) params.set("province", province);
    if (priceRange) params.set("priceRange", priceRange);
    router.push(`/tours?${params.toString()}`);
  };

  return (
    <section className="w-full relative z-30 -mt-10 sm:-mt-14 pb-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Unified Card Container with Soft Shadow */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-[0_8px_30px_rgba(0,0,0,0.06)] border border-gray-100">
          <div className="flex items-center gap-2 mb-4 text-gray-800">
            <div className="bg-[#00A99D]/10 p-1.5 rounded-md">
              <Filter className="w-4 h-4 text-[#00A99D]" />
            </div>
            <h2 className="text-lg font-bold">ค้นหาทัวร์</h2>
          </div>

          <div className="flex flex-col gap-5">
            {/* 1. Main Search Input */}
            <div className="w-full relative">
              <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#00A99D] w-4 h-4 shrink-0" />
              <input
                type="text"
                placeholder="พิมพ์ชื่อสถานที่, จังหวัด หรือชื่อทัวร์ที่ต้องการ..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-50/80 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#00A99D]/50 focus:border-[#00A99D] outline-none transition-all text-sm text-gray-800 placeholder:text-gray-400 font-medium"
              />
            </div>

            {/* 2. Primary Filters Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Category */}
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-gray-400 flex items-center gap-1.5 uppercase tracking-wide">
                  <Tag className="w-3 h-3" /> Category
                </label>
                <div className="relative group">
                  <select
                    className="w-full p-2.5 bg-gray-50/80 border border-gray-200 rounded-lg appearance-none group-hover:border-gray-300 focus:bg-white focus:ring-1 focus:ring-[#00A99D]/50 focus:border-[#00A99D] outline-none transition-all text-sm text-gray-700 cursor-pointer"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="">ประเภททั้งหมด</option>
                    {types.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none group-hover:text-gray-600 transition-colors" />
                </div>
              </div>

              {/* Region */}
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-gray-400 flex items-center gap-1.5 uppercase tracking-wide">
                  <Map className="w-3 h-3" /> Region
                </label>
                <div className="relative group">
                  <select
                    className="w-full p-2.5 bg-gray-50/80 border border-gray-200 rounded-lg appearance-none group-hover:border-gray-300 focus:bg-white focus:ring-1 focus:ring-[#00A99D]/50 focus:border-[#00A99D] outline-none transition-all text-sm text-gray-700 cursor-pointer"
                    value={region}
                    onChange={(e) => {
                      setRegion(e.target.value);
                      setProvince(""); // reset province
                    }}
                  >
                    <option value="">ทุกภูมิภาค</option>
                    {REGIONS.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none group-hover:text-gray-600 transition-colors" />
                </div>
              </div>

              {/* Province */}
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-gray-400 flex items-center gap-1.5 uppercase tracking-wide">
                  <MapPin className="w-3 h-3" /> Province
                </label>
                <div className="relative group">
                  <select
                    className="w-full p-2.5 bg-gray-50/80 border border-gray-200 rounded-lg appearance-none group-hover:border-gray-300 focus:bg-white focus:ring-1 focus:ring-[#00A99D]/50 focus:border-[#00A99D] outline-none transition-all text-sm text-gray-700 cursor-pointer"
                    value={province}
                    onChange={(e) => handleProvinceChange(e.target.value)}
                  >
                    <option value="">ทุกจังหวัด</option>
                    {filteredProvinces.map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none group-hover:text-gray-600 transition-colors" />
                </div>
              </div>

              {/* Budget */}
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-gray-400 flex items-center gap-1.5 uppercase tracking-wide">
                  <Banknote className="w-3 h-3" /> Budget
                </label>
                <div className="relative group">
                  <select
                    className="w-full p-2.5 bg-gray-50/80 border border-gray-200 rounded-lg appearance-none group-hover:border-gray-300 focus:bg-white focus:ring-1 focus:ring-[#00A99D]/50 focus:border-[#00A99D] outline-none transition-all text-sm text-gray-700 cursor-pointer"
                    value={priceRange}
                    onChange={(e) => setPriceRange(e.target.value)}
                  >
                    <option value="">ทุกช่วงราคา</option>
                    {prices.map((p) => (
                      <option key={p} value={p}>
                        {p} บาท
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none group-hover:text-gray-600 transition-colors" />
                </div>
              </div>
            </div>

            {/* 3. Single CTA Button */}
            <div className="mt-3 flex justify-center lg:justify-end">
              <button
                onClick={handleSearch}
                className="w-full lg:w-auto px-8 py-3 bg-[#00A99D] hover:bg-[#008F85] text-white font-bold rounded-xl shadow-[0_4px_14px_rgba(0,169,157,0.25)] hover:shadow-[0_6px_20px_rgba(0,169,157,0.3)] transition-all flex items-center justify-center gap-2 text-sm transform hover:-translate-y-0.5"
              >
                <Search className="w-4 h-4" />
                ค้นหาทัวร์
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
