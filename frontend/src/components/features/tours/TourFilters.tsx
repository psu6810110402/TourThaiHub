"use client";

import React from "react";
import { 
  ChevronDown, 
  ArrowUpDown, 
  Tag, 
  Compass, 
  Star,
  MapPin,
  Banknote
} from "lucide-react";
import * as Popover from "@radix-ui/react-popover";
import { REGIONS, THAI_PROVINCES } from "@/lib/thai-provinces";
import { PriceRangeSlider } from "@/components/ui/PriceRangeSlider";

export type SortOption = "latest" | "price_asc" | "price_desc" | "rating" | "popular";

interface FilterSelectProps {
  id: string;
  label: string;
  icon: React.ElementType;
  value: string | number;
  options: { value: string | number; label: string; count?: number }[];
  onChange: (val: any) => void;
  isRating?: boolean;
}

const FilterSelect = ({
  label,
  icon: Icon,
  value,
  options,
  onChange,
}: FilterSelectProps) => (
  <div className="group relative flex-1 min-w-[140px] px-4 py-2 border-r border-gray-100 last:border-0 hover:bg-[#00A99D]/5 transition-colors">
    <label className="block text-[10px] font-bold text-[#00A99D]/70 mb-0.5 uppercase tracking-widest">{label}</label>
    <div className="relative flex items-center gap-2">
      <Icon className="w-3.5 h-3.5 text-[#00A99D]/50" />
      <select
        value={value}
        onChange={(e) => {
          const val = typeof value === 'number' ? Number(e.target.value) : e.target.value;
          onChange(val);
        }}
        className="appearance-none bg-transparent text-gray-900 text-sm font-bold focus:outline-none cursor-pointer w-full pr-6"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label} {opt.count !== undefined && opt.count > 0 ? `(${opt.count})` : ""}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#00A99D]/40 pointer-events-none" />
    </div>
  </div>
);

interface TourFiltersProps {
  currentFilters: {
    sort: SortOption;
    tourType: string;
    region: string;
    province: string;
    rating: number;
    minPrice: number;
    maxPrice: number;
  };
  onFilterChange: (key: string, value: any) => void;
  priceBounds: [number, number];
  counts?: {
    regions: Record<string, number>;
    provinces: Record<string, number>;
    types: Record<string, number>;
  };
}

export function TourFilters({ 
  currentFilters, 
  onFilterChange,
  priceBounds,
  counts 
}: TourFiltersProps) {
  const SORT_OPTIONS = [
    { value: "latest", label: "ล่าสุด" },
    { value: "price_asc", label: "ราคาต่ำ → สูง" },
    { value: "price_desc", label: "ราคาสูง → ต่ำ" },
    { value: "rating", label: "คะแนนสูงสุด" },
    { value: "popular", label: "ยอดนิยม" },
  ];

  const TOUR_TYPES = [
    { value: "", label: "ทั้งหมด" },
    { value: "ONE_DAY", label: "ทัวร์วันเดียว" },
    { value: "PACKAGE", label: "แพ็คเกจ" },
  ];

  const RATING_OPTIONS = [
    { value: 0, label: "ทั้งหมด" },
    { value: 3, label: "3+ ขึ้นไป" },
    { value: 4, label: "4+ ขึ้นไป" },
    { value: 4.5, label: "4.5+ ขึ้นไป" },
  ];


  const filteredProvinces = currentFilters.region
    ? THAI_PROVINCES.filter(p => p.region === currentFilters.region)
    : THAI_PROVINCES;

  return (
    <div className="bg-white rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.04)] border border-gray-100 p-1 flex flex-col lg:flex-row items-stretch lg:items-center">
      {/* Sort Filter */}
      <FilterSelect 
        id="sort"
        label="จัดเรียง"
        icon={ArrowUpDown}
        value={currentFilters.sort}
        options={SORT_OPTIONS}
        onChange={(val) => onFilterChange("sort", val)}
      />

      {/* Type Filter */}
      <FilterSelect 
        id="type"
        label="ประเภททริป"
        icon={Tag}
        value={currentFilters.tourType}
        options={TOUR_TYPES.map(t => ({ 
          ...t, 
          count: counts?.types[t.value || 'all'] 
        }))}
        onChange={(val) => onFilterChange("tourType", val)}
      />

      {/* Region Filter */}
      <FilterSelect 
        id="region"
        label="ภูมิภาค"
        icon={Compass}
        value={currentFilters.region}
        options={[
          { value: "", label: "ทั้งหมด" },
          ...REGIONS.map(r => ({ ...r, count: counts?.regions[r.value] }))
        ]}
        onChange={(val) => {
          onFilterChange("region", val);
          onFilterChange("province", "");
        }}
      />

      {/* Province Filter */}
      <FilterSelect 
        id="province"
        label="จังหวัด"
        icon={MapPin}
        value={currentFilters.province}
        options={[
          { value: "", label: "ทั้งหมด" },
          ...filteredProvinces.map(p => ({ 
            value: p.name, 
            label: p.name,
            count: counts?.provinces[p.name] 
          }))
        ]}
        onChange={(val) => onFilterChange("province", val)}
      />

      {/* Rating Filter */}
      <FilterSelect 
        id="rating"
        label="คะแนนรีวิว"
        icon={Star}
        value={currentFilters.rating}
        options={RATING_OPTIONS}
        onChange={(val) => onFilterChange("rating", val)}
        isRating={true}
      />

      {/* Price Filter */}
      <Popover.Root>
        <Popover.Trigger asChild>
          <button className="group relative flex-1 min-w-[140px] px-4 py-2 hover:bg-[#00A99D]/5 transition-colors text-left focus:outline-none">
            <label className="block text-[10px] font-bold text-[#00A99D]/70 mb-0.5 uppercase tracking-widest cursor-pointer">ช่วงราคา</label>
            <div className="flex items-center gap-2">
              <Banknote className="w-3.5 h-3.5 text-[#00A99D]/50" />
              <div className="text-gray-900 text-sm font-bold flex items-center gap-1">
                <span>฿{currentFilters.minPrice.toLocaleString()}</span>
                <span className="text-gray-400 font-medium">-</span>
                <span>฿{currentFilters.maxPrice.toLocaleString()}</span>
              </div>
              <ChevronDown className="ml-auto w-3.5 h-3.5 text-[#00A99D]/40 group-data-[state=open]:rotate-180 transition-transform" />
            </div>
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content 
            className="z-50 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 p-6 animate-in fade-in zoom-in duration-200"
            sideOffset={8}
            align="end"
          >
            <h4 className="text-sm font-black text-gray-900 mb-4">เลือกช่วงราคา</h4>
            <PriceRangeSlider 
              min={priceBounds[0]}
              max={priceBounds[1]}
              value={[currentFilters.minPrice, currentFilters.maxPrice]}
              onValueChange={(val) => {
                onFilterChange("minPrice", val[0]);
                onFilterChange("maxPrice", val[1]);
              }}
            />
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}
