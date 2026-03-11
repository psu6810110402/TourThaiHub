"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
import { REGIONS, THAI_PROVINCES, type RegionKey } from "@/lib/thai-provinces";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface TourFiltersProps {

  onFilterChange?: (filters: any) => void;
}

export function TourFilters({ onFilterChange }: TourFiltersProps) {
  const [region, setRegion] = useState("");
  const [province, setProvince] = useState("");
  const [maxPrice, setMaxPrice] = useState(50000);

  const filteredProvinces = region
    ? THAI_PROVINCES.filter((p) => p.region === region)
    : THAI_PROVINCES;

  const handleRegionChange = (value: string) => {
    setRegion(value);
    setProvince("");
    onFilterChange?.({ region: value, province: "", maxPrice });
  };

  const handleProvinceChange = (value: string) => {
    setProvince(value);
    onFilterChange?.({ region, province: value, maxPrice });
  };

  const handlePriceChange = (value: number) => {
    setMaxPrice(value);
    onFilterChange?.({ region, province, maxPrice: value });
  };

  return (
    <div className="p-4 border rounded-lg space-y-4">
      <h3 className="font-semibold">กรองผลลัพธ์</h3>

      {/* ภาค */}
      <div>
        <label className="block text-sm mb-1 font-medium text-gray-600">
          ภาค
        </label>
        <div className="relative">
          <select
            className="w-full p-2 border rounded appearance-none pr-8"
            value={region}
            onChange={(e) => handleRegionChange(e.target.value)}
          >
            <option value="">ทั้งหมด</option>
            {REGIONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* จังหวัด */}
      <div>
        <label className="block text-sm mb-1 font-medium text-gray-600">
          จังหวัด
        </label>
        <div className="relative">
          <select
            className="w-full p-2 border rounded appearance-none pr-8"
            value={province}
            onChange={(e) => handleProvinceChange(e.target.value)}
          >
            <option value="">ทั้งหมด</option>
            {filteredProvinces.map((p) => (
              <option key={p.name} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* ราคา */}
      <div>
        <label className="block text-sm mb-1 font-medium text-gray-600">
          ราคาสูงสุด: ฿{maxPrice.toLocaleString()}
        </label>
        <input
          type="range"
          className="w-full accent-teal-500"
          min="0"
          max="50000"
          step="500"
          value={maxPrice}
          onChange={(e) => handlePriceChange(Number(e.target.value))}
        />
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>฿0</span>
          <span>฿50,000</span>
        </div>
      </div>
    </div>
  );
}
