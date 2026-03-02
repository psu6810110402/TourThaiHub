"use client";

import React, { useState } from "react";
import { Filter, ChevronDown, Tag, Map, Banknote } from "lucide-react";

// 1. ข้อมูลจังหวัดทั้ง 77 จังหวัด แบ่งตามภาค
const provincesByRegion = {
  "ภาคเหนือ": ["เชียงใหม่", "เชียงราย", "ลำปาง", "ลำพูน", "แม่ฮ่องสอน", "น่าน", "พะเยา", "แพร่", "อุตรดิตถ์"],
  "ภาคตะวันออกเฉียงเหนือ": ["นครราชสีมา", "ขอนแก่น", "อุบลราชธานี", "อุดรธานี", "หนองคาย", "บุรีรัมย์", "ศรีสะเกษ", "สุรินทร์", "ชัยภูมิ", "เลย", "ร้อยเอ็ด", "มหาสารคาม", "สกลนคร", "นครพนม", "มุกดาหาร", "ยโสธร", "อำนาจเจริญ", "หนองบัวลำภู", "บึงกาฬ"],
  "ภาคกลาง": ["กรุงเทพมหานคร", "สมุทรปราการ", "นนทบุรี", "ปทุมธานี", "พระนครศรีอยุธยา", "อ่างทอง", "ลพบุรี", "สิงห์บุรี", "ชัยนาท", "สระบุรี"],
  "ภาคตะวันออก": ["ชลบุรี", "ระยอง", "จันทบุรี", "ตราด", "ฉะเชิงเทรา", "ปราจีนบุรี", "นครนายก", "สระแก้ว"],
  "ภาคตะวันตก": ["ราชบุรี", "กาญจนบุรี", "สุพรรณบุรี", "นครปฐม", "สมุทรสาคร", "สมุทรสงคราม", "เพชรบุรี", "ประจวบคีรีขันธ์"],
  "ภาคใต้": ["ภูเก็ต", "สุราษฎร์ธานี", "สงขลา", "กระบี่", "พังงา", "นครศรีธรรมราช", "ตรัง", "ชุมพร", "ระนอง", "สตูล", "พัทลุง", "ปัตตานี", "ยะลา", "นราธิวาส"]
};

export default function QuickSearch() {
  const [category, setCategory] = useState("");
  const [region, setRegion] = useState("");
  const [province, setProvince] = useState(""); // เพิ่ม State สำหรับจังหวัด
  const [priceRange, setPriceRange] = useState("");

  const types = ["ทริป 1 วัน", "ทริปแพ็คเกจ"];
  const prices = ["0 - 1,000", "1,001 - 3,000", "3,001 - 5,000", "5,000+"];

  // ฟังก์ชันเมื่อเปลี่ยนภาค - รีเซ็ตจังหวัด
  const handleRegionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRegion(e.target.value);
    setProvince(""); // รีเซ็ตจังหวัดเมื่อเปลี่ยนภาค
  };

  return (
    <section className="w-full py-16 bg-white">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center gap-2 mb-8 text-gray-800">
          <div className="bg-[#00A99D]/10 p-2 rounded-lg">
            <Filter className="w-5 h-5 text-[#00A99D]" />
          </div>
          <h2 className="text-2xl font-bold">Quick Search</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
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
                {types.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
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
                onChange={handleRegionChange}
              >
                <option value="">ทุกภูมิภาค</option>
                {Object.keys(provincesByRegion).map((reg) => (
                  <option key={reg} value={reg}>
                    {reg}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* กรองจังหวัด */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-500 flex items-center gap-2 uppercase tracking-wider">
              <Map className="w-4 h-4" /> Province
            </label>
            <div className="relative">
              <select
                className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl appearance-none focus:ring-2 focus:ring-[#00A99D] outline-none shadow-sm transition-all"
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                disabled={!region} // ปิดหากยังไม่ได้เลือกภาค
              >
                <option value="">ทุกจังหวัด</option>
                {region && provincesByRegion[region as keyof typeof provincesByRegion].map((prov) => (
                  <option key={prov} value={prov}>
                    {prov}
                  </option>
                ))}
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
                {prices.map((p) => (
                  <option key={p} value={p}>
                    {p} บาท
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}