'use client';

import { useState, useRef, useEffect } from 'react';
import {
  ArrowUpDown,
  ChevronDown,
  Search,
  Star,
  DollarSign,
  MapPin,
  Compass,
} from 'lucide-react';
import { REGIONS, THAI_PROVINCES } from '@/lib/thai-provinces';

// ── Filter Types ──
export type SortOption = 'default' | 'name-asc' | 'name-desc' | 'price-asc' | 'price-desc';

export interface PriceRange {
  min: number;
  max: number; // -1 means 50,000++
}

export interface PopularFilters {
  minRating: number;
  minReviews: number;
}

export interface TourFilterState {
  sort: SortOption;
  price: PriceRange;
  popular: PopularFilters;
  region: string;       // e.g. "CENTRAL" or "" for all
  province: string;     // e.g. "เชียงใหม่" or "" for all
  tourType: string;     // "ONE_DAY" | "PACKAGE" | "" for all
}

interface TourSearchHeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearch: () => void;
  filters: TourFilterState;
  onFiltersChange: (filters: TourFilterState) => void;
}

// ── Hook: close on outside click ──
function useClickOutside(ref: React.RefObject<HTMLDivElement | null>, onClose: () => void) {
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [ref, onClose]);
}

// ── Tour type options ──
const TOUR_TYPES = [
  { value: '', label: 'ทั้งหมด' },
  { value: 'ONE_DAY', label: 'วันเดย์ทริป' },
  { value: 'PACKAGE', label: 'แพ็กเกจทริป' },
];

// ── Component ──
export function TourSearchHeader({
  searchQuery,
  onSearchChange,
  onSearch,
  filters,
  onFiltersChange,
}: TourSearchHeaderProps) {
  type PanelKey = 'sort' | 'price' | 'popular' | 'location' | 'tripType';
  const [openPanel, setOpenPanel] = useState<PanelKey | null>(null);

  const sortRef = useRef<HTMLDivElement>(null);
  const priceRef = useRef<HTMLDivElement>(null);
  const popularRef = useRef<HTMLDivElement>(null);
  const locationRef = useRef<HTMLDivElement>(null);
  const tripTypeRef = useRef<HTMLDivElement>(null);

  useClickOutside(sortRef, () => { if (openPanel === 'sort') setOpenPanel(null); });
  useClickOutside(priceRef, () => { if (openPanel === 'price') setOpenPanel(null); });
  useClickOutside(popularRef, () => { if (openPanel === 'popular') setOpenPanel(null); });
  useClickOutside(locationRef, () => { if (openPanel === 'location') setOpenPanel(null); });
  useClickOutside(tripTypeRef, () => { if (openPanel === 'tripType') setOpenPanel(null); });

  const toggle = (panel: PanelKey) =>
    setOpenPanel((prev) => (prev === panel ? null : panel));

  // ── Sort ──
  const sortLabels: Record<SortOption, string> = {
    default: 'เรียงตาม',
    'name-asc': 'ชื่อ ก → ฮ',
    'name-desc': 'ชื่อ ฮ → ก',
    'price-asc': 'ราคาต่ำ → สูง',
    'price-desc': 'ราคาสูง → ต่ำ',
  };
  const setSort = (opt: SortOption) => {
    onFiltersChange({ ...filters, sort: opt });
    setOpenPanel(null);
  };

  // ── Price ──
  const [priceMinInput, setPriceMinInput] = useState(String(filters.price.min));
  const [priceMaxInput, setPriceMaxInput] = useState(
    filters.price.max === -1 ? '' : String(filters.price.max)
  );
  const applyPrice = () => {
    let min = parseInt(priceMinInput) || 0;
    let max = parseInt(priceMaxInput) || -1;
    if (min < 0) min = 0;
    if (max > 50000) max = -1;
    onFiltersChange({ ...filters, price: { min, max } });
    setOpenPanel(null);
  };
  const resetPrice = () => {
    setPriceMinInput('0');
    setPriceMaxInput('');
    onFiltersChange({ ...filters, price: { min: 0, max: -1 } });
    setOpenPanel(null);
  };
  const priceLabel = () => {
    const { min, max } = filters.price;
    if (min === 0 && max === -1) return 'ราคา';
    const fmtMin = min.toLocaleString();
    const fmtMax = max === -1 ? '50,000++' : max.toLocaleString();
    return `฿${fmtMin} – ฿${fmtMax}`;
  };

  // ── Popular ──
  const ratingOptions = [0, 3, 3.5, 4, 4.5];
  const reviewOptions = [0, 10, 50, 100, 500];
  const setPopular = (field: 'minRating' | 'minReviews', value: number) => {
    onFiltersChange({ ...filters, popular: { ...filters.popular, [field]: value } });
  };
  const popularLabel = () => {
    const { minRating, minReviews } = filters.popular;
    if (minRating === 0 && minReviews === 0) return 'ยอดนิยม';
    const parts: string[] = [];
    if (minRating > 0) parts.push(`${minRating}+ ดาว`);
    if (minReviews > 0) parts.push(`${minReviews}+ รีวิว`);
    return parts.join(', ');
  };
  const resetPopular = () => {
    onFiltersChange({ ...filters, popular: { minRating: 0, minReviews: 0 } });
    setOpenPanel(null);
  };

  // ── Location (Region + Province) ──
  const filteredProvinces = filters.region
    ? THAI_PROVINCES.filter((p) => p.region === filters.region)
    : THAI_PROVINCES;

  const locationLabel = () => {
    if (filters.province) return filters.province;
    if (filters.region) {
      return REGIONS.find((r) => r.value === filters.region)?.label || 'ภาค';
    }
    return 'ภาค / จังหวัด';
  };

  const resetLocation = () => {
    onFiltersChange({ ...filters, region: '', province: '' });
    setOpenPanel(null);
  };

  // ── Trip Type ──
  const tripTypeLabel = () => {
    if (!filters.tourType) return 'ชนิดทริป';
    return TOUR_TYPES.find((t) => t.value === filters.tourType)?.label || 'ชนิดทริป';
  };

  // ── Styles ──
  const btnBase =
    'flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer';
  const btnNormal = `${btnBase} border border-white/60 hover:bg-white/10`;
  const btnActive = `${btnBase} bg-white text-emerald-700 shadow-sm`;

  const dropdownPanel =
    'absolute left-0 top-full mt-2 bg-white text-gray-800 rounded-xl shadow-xl border border-gray-100 z-50 animate-in fade-in slide-in-from-top-2';

  return (
    <div className="bg-emerald-600 text-white pb-4 pt-24 px-4 sm:px-6 lg:px-8 relative overflow-visible z-30">
      <div className="container mx-auto space-y-4">
        {/* Search Input + Button */}
        <div className="flex items-center gap-2 w-full">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-500" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-3 border border-transparent rounded-lg leading-5 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 sm:text-sm shadow-sm"
              placeholder="ค้นหาชื่อทัวร์ หรือสถานที่..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') onSearch(); }}
            />
          </div>
          <button
            onClick={onSearch}
            className="flex items-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white px-5 py-3 rounded-lg text-sm font-semibold transition-colors shadow-sm"
          >
            <Search className="w-4 h-4" />
            <span className="hidden sm:inline">ค้นหา</span>
          </button>
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center gap-2 pb-1 flex-wrap">
          {/* ── Sort ── */}
          <div className="relative" ref={sortRef}>
            <button
              onClick={() => toggle('sort')}
              className={filters.sort !== 'default' ? btnActive : btnNormal}
            >
              <ArrowUpDown className="w-4 h-4" />
              <span>{sortLabels[filters.sort]}</span>
              <ChevronDown className={`w-3 h-3 transition-transform ${openPanel === 'sort' ? 'rotate-180' : ''}`} />
            </button>
            {openPanel === 'sort' && (
              <div className={`${dropdownPanel} w-52 py-1`}>
                {(Object.entries(sortLabels) as [SortOption, string][]).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setSort(key)}
                    className={`w-full text-left px-4 py-2.5 text-sm hover:bg-emerald-50 transition-colors ${
                      filters.sort === key ? 'text-emerald-600 font-semibold bg-emerald-50' : ''
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Price ── */}
          <div className="relative" ref={priceRef}>
            <button
              onClick={() => toggle('price')}
              className={filters.price.min > 0 || filters.price.max !== -1 ? btnActive : btnNormal}
            >
              <DollarSign className="w-4 h-4" />
              <span>{priceLabel()}</span>
              <ChevronDown className={`w-3 h-3 transition-transform ${openPanel === 'price' ? 'rotate-180' : ''}`} />
            </button>
            {openPanel === 'price' && (
              <div className={`${dropdownPanel} w-72 p-4`}>
                <p className="text-sm font-semibold mb-3">เลือกช่วงราคา (฿)</p>
                <div className="flex items-center gap-2 mb-2">
                  <input type="number" min={0} placeholder="เริ่มต้น" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" value={priceMinInput} onChange={(e) => setPriceMinInput(e.target.value)} />
                  <span className="text-gray-400">–</span>
                  <input type="number" min={0} placeholder="สิ้นสุด" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400" value={priceMaxInput} onChange={(e) => setPriceMaxInput(e.target.value)} />
                </div>
                <p className="text-xs text-gray-400 mb-3">* หากราคาเกิน 50,000 จะแสดงเป็น ฿50,000++</p>
                <div className="flex gap-2">
                  <button onClick={resetPrice} className="flex-1 text-sm text-gray-500 hover:text-gray-700 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">ล้าง</button>
                  <button onClick={applyPrice} className="flex-1 text-sm text-white bg-emerald-600 hover:bg-emerald-700 py-1.5 rounded-lg transition-colors">ตกลง</button>
                </div>
              </div>
            )}
          </div>

          {/* ── Location (Region / Province) ── */}
          <div className="relative" ref={locationRef}>
            <button
              onClick={() => toggle('location')}
              className={filters.region || filters.province ? btnActive : btnNormal}
            >
              <MapPin className="w-4 h-4" />
              <span>{locationLabel()}</span>
              <ChevronDown className={`w-3 h-3 transition-transform ${openPanel === 'location' ? 'rotate-180' : ''}`} />
            </button>
            {openPanel === 'location' && (
              <div className={`${dropdownPanel} w-72 p-4 max-h-80 overflow-y-auto`}>
                {/* Region */}
                <p className="text-sm font-semibold mb-2">ภาค</p>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  <button
                    onClick={() => onFiltersChange({ ...filters, region: '', province: '' })}
                    className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${
                      !filters.region ? 'bg-emerald-600 text-white border-emerald-600' : 'border-gray-200 text-gray-600 hover:bg-emerald-50'
                    }`}
                  >
                    ทั้งหมด
                  </button>
                  {REGIONS.map((r) => (
                    <button
                      key={r.value}
                      onClick={() => onFiltersChange({ ...filters, region: r.value, province: '' })}
                      className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${
                        filters.region === r.value ? 'bg-emerald-600 text-white border-emerald-600' : 'border-gray-200 text-gray-600 hover:bg-emerald-50'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>

                {/* Province */}
                <p className="text-sm font-semibold mb-2">จังหวัด</p>
                <select
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 mb-3"
                  value={filters.province}
                  onChange={(e) => onFiltersChange({ ...filters, province: e.target.value })}
                >
                  <option value="">ทั้งหมด</option>
                  {filteredProvinces.map((p) => (
                    <option key={p.name} value={p.name}>{p.name}</option>
                  ))}
                </select>

                <button onClick={resetLocation} className="w-full text-sm text-gray-500 hover:text-gray-700 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                  ล้างตัวกรอง
                </button>
              </div>
            )}
          </div>

          {/* ── Trip Type ── */}
          <div className="relative" ref={tripTypeRef}>
            <button
              onClick={() => toggle('tripType')}
              className={filters.tourType ? btnActive : btnNormal}
            >
              <Compass className="w-4 h-4" />
              <span>{tripTypeLabel()}</span>
              <ChevronDown className={`w-3 h-3 transition-transform ${openPanel === 'tripType' ? 'rotate-180' : ''}`} />
            </button>
            {openPanel === 'tripType' && (
              <div className={`${dropdownPanel} w-48 py-1`}>
                {TOUR_TYPES.map((t) => (
                  <button
                    key={t.value}
                    onClick={() => {
                      onFiltersChange({ ...filters, tourType: t.value });
                      setOpenPanel(null);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-sm hover:bg-emerald-50 transition-colors ${
                      filters.tourType === t.value ? 'text-emerald-600 font-semibold bg-emerald-50' : ''
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Popular Filters ── */}
          <div className="relative" ref={popularRef}>
            <button
              onClick={() => toggle('popular')}
              className={filters.popular.minRating > 0 || filters.popular.minReviews > 0 ? btnActive : btnNormal}
            >
              <Star className="w-4 h-4" />
              <span>{popularLabel()}</span>
              <ChevronDown className={`w-3 h-3 transition-transform ${openPanel === 'popular' ? 'rotate-180' : ''}`} />
            </button>
            {openPanel === 'popular' && (
              <div className={`${dropdownPanel} w-64 p-4`}>
                <p className="text-sm font-semibold mb-2">เรตติ้งขั้นต่ำ</p>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {ratingOptions.map((r) => (
                    <button
                      key={r}
                      onClick={() => setPopular('minRating', r)}
                      className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${
                        filters.popular.minRating === r ? 'bg-emerald-600 text-white border-emerald-600' : 'border-gray-200 text-gray-600 hover:bg-emerald-50'
                      }`}
                    >
                      {r === 0 ? 'ทั้งหมด' : `${r}+ ⭐`}
                    </button>
                  ))}
                </div>
                <p className="text-sm font-semibold mb-2">จำนวนรีวิวขั้นต่ำ</p>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {reviewOptions.map((r) => (
                    <button
                      key={r}
                      onClick={() => setPopular('minReviews', r)}
                      className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${
                        filters.popular.minReviews === r ? 'bg-emerald-600 text-white border-emerald-600' : 'border-gray-200 text-gray-600 hover:bg-emerald-50'
                      }`}
                    >
                      {r === 0 ? 'ทั้งหมด' : `${r}+`}
                    </button>
                  ))}
                </div>
                <button onClick={resetPopular} className="w-full text-sm text-gray-500 hover:text-gray-700 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                  ล้างตัวกรอง
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
