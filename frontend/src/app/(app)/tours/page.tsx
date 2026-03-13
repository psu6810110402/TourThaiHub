// frontend/src/app/(app)/tours/page.tsx
"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { TourCard, type Tour } from "@/components/features/tours/TourCard";
import { REGIONS, CATEGORIES, THAI_PROVINCES } from "@/lib/thai-provinces";
import {
  Search,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Star,
  X,
  ArrowUpDown,
  MapPin,
  Compass,
  Tag,
  DollarSign,
} from "lucide-react";

type SortOption = "latest" | "price_asc" | "price_desc" | "rating" | "popular";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "latest", label: "ล่าสุด" },
  { value: "price_asc", label: "ราคาต่ำ → สูง" },
  { value: "price_desc", label: "ราคาสูง → ต่ำ" },
  { value: "rating", label: "คะแนนสูงสุด" },
  { value: "popular", label: "ยอดนิยม" },
];

const PRICE_RANGES = [
  { label: "ทั้งหมด", min: 0, max: Infinity },
  { label: "฿0 – ฿1,500", min: 0, max: 1500 },
  { label: "฿1,500 – ฿3,000", min: 1500, max: 3000 },
  { label: "฿3,000 – ฿5,000", min: 3000, max: 5000 },
  { label: "฿5,000 – ฿10,000", min: 5000, max: 10000 },
  { label: "฿10,000+", min: 10000, max: Infinity },
];

const RATING_OPTIONS = [
  { label: "ทั้งหมด", min: 0 },
  { label: "★ 3+ ขึ้นไป", min: 3 },
  { label: "★ 4+ ขึ้นไป", min: 4 },
  { label: "★ 4.5+ ขึ้นไป", min: 4.5 },
];

const TOUR_TYPES = [
  { value: "", label: "ทั้งหมด" },
  { value: "ONE_DAY", label: "ทัวร์วันเดียว" },
  { value: "PACKAGE", label: "แพ็คเกจ" },
];

export default function ToursPage() {
  // ─── Filters State ──────────────────────────────
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("latest");
  const [region, setRegion] = useState("");
  const [province, setProvince] = useState("");
  const [tourType, setTourType] = useState("");
  const [category, setCategory] = useState("");
  const [priceRange, setPriceRange] = useState(0); // index of PRICE_RANGES
  const [minRating, setMinRating] = useState(0);

  // ─── Collapsible sidebar sections ────────────────
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    sort: true,
    type: true,
    region: true,
    price: true,
    rating: true,
    category: false,
  });

  const toggleSection = (key: string) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  // ─── Mobile sidebar ──────────────────────────────
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ─── Fetch all tours ─────────────────────────────
  const {
    data: allTours = [],
    isLoading,
    error,
  } = useQuery<Tour[]>({
    queryKey: ["tours", "all"],
    queryFn: async () => {
      const res = await api.get("/tours", { params: { all: true } });
      return (res.data?.data || res.data) as Tour[];
    },
    staleTime: 60_000,
  });

  // ─── Province list filtered by region ────────────
  const filteredProvinces = region
    ? THAI_PROVINCES.filter((p) => p.region === region)
    : THAI_PROVINCES;

  // ─── Client-Side Filter + Sort ───────────────────
  const filteredTours = useMemo(() => {
    let result = [...allTours];

    // search
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.name?.toLowerCase().includes(q) ||
          t.location?.toLowerCase().includes(q) ||
          t.description?.toLowerCase().includes(q),
      );
    }

    // region
    if (region) result = result.filter((t: any) => t.region === region);

    // province
    if (province) result = result.filter((t: any) => t.province === province);

    // type
    if (tourType) result = result.filter((t) => t.type === tourType);

    // category
    if (category) result = result.filter((t: any) => t.category === category);

    // price
    const pr = PRICE_RANGES[priceRange];
    if (pr && pr.max !== Infinity) {
      result = result.filter((t) => t.price >= pr.min && t.price <= pr.max);
    } else if (pr && pr.min > 0) {
      result = result.filter((t) => t.price >= pr.min);
    }

    // rating
    if (minRating > 0)
      result = result.filter((t) => (t.averageRating || 0) >= minRating);

    // sort
    switch (sort) {
      case "price_asc":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        result.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        result.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
        break;
      case "popular":
        result.sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0));
        break;
      default:
        break; // latest = default API order
    }

    return result;
  }, [
    allTours,
    search,
    region,
    province,
    tourType,
    category,
    priceRange,
    minRating,
    sort,
  ]);

  // ─── Active filter count for badge ───────────────
  const activeFilterCount = [
    region,
    province,
    tourType,
    category,
    priceRange > 0,
    minRating > 0,
  ].filter(Boolean).length;

  const clearAll = () => {
    setSearch("");
    setSort("latest");
    setRegion("");
    setProvince("");
    setTourType("");
    setCategory("");
    setPriceRange(0);
    setMinRating(0);
  };

  // ─── Sidebar Section Component ───────────────────
  const Section = ({
    id,
    icon,
    title,
    children,
  }: {
    id: string;
    icon: React.ReactNode;
    title: string;
    children: React.ReactNode;
  }) => (
    <div className="border-b border-slate-100 last:border-b-0">
      <button
        onClick={() => toggleSection(id)}
        className="w-full flex items-center justify-between py-3 px-1 text-left group"
      >
        <span className="flex items-center gap-2 text-sm font-bold text-slate-700 group-hover:text-teal-600 transition">
          {icon}
          {title}
        </span>
        {openSections[id] ? (
          <ChevronUp className="w-4 h-4 text-slate-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400" />
        )}
      </button>
      {openSections[id] && <div className="pb-4 px-1">{children}</div>}
    </div>
  );

  // ─── Radio-Style Button ──────────────────────────
  const RadioBtn = ({
    active,
    label,
    onClick,
    count,
  }: {
    active: boolean;
    label: string;
    onClick: () => void;
    count?: number;
  }) => (
    <button
      onClick={onClick}
      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
        active
          ? "bg-teal-50 text-teal-700 font-bold border border-teal-200"
          : "text-slate-600 hover:bg-slate-50 font-medium"
      }`}
    >
      <span className="flex items-center justify-between">
        {label}
        {count !== undefined && (
          <span className="text-[10px] font-bold text-slate-400">{count}</span>
        )}
      </span>
    </button>
  );

  // ─── Render ──────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* ─── Header ─── */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              ค้นหาทัวร์
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              ค้นพบประสบการณ์การเดินทางที่สมบูรณ์แบบสำหรับคุณ
            </p>
          </div>

          {/* Search & Actions - MOBILE OPTIMIZED */}
          <div className="flex flex-row w-full lg:w-auto gap-3 items-center">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="ค้นหาชื่อทัวร์ หรือสถานที่..."
                className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition shadow-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {/* Mobile filter toggle */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 shadow-sm relative whitespace-nowrap"
            >
              <SlidersHorizontal className="w-4 h-4" />
              ตัวกรอง
              {activeFilterCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-teal-600 text-white rounded-full text-[10px] font-black flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
            <div className="hidden md:flex items-center gap-2">
              <span className="text-sm font-bold text-slate-500 bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-sm">
                {filteredTours.length} รายการ
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-8">
          {/* ═══ Sidebar ═══ */}
          <aside
            className={`${
              sidebarOpen
                ? "fixed inset-0 z-50 bg-white p-6 overflow-y-auto"
                : "hidden"
            } md:block md:relative md:w-72 md:flex-shrink-0`}
          >
            <div className="bg-white md:rounded-2xl md:border md:border-slate-100 md:shadow-sm md:p-5 md:sticky md:top-24">
              {/* Sidebar header */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-teal-600" />
                  ตัวกรอง
                  {activeFilterCount > 0 && (
                    <span className="ml-1 w-5 h-5 bg-teal-600 text-white rounded-full text-[10px] font-black flex items-center justify-center">
                      {activeFilterCount}
                    </span>
                  )}
                </h3>
                <div className="flex items-center gap-2">
                  {activeFilterCount > 0 && (
                    <button
                      onClick={clearAll}
                      className="text-[10px] font-bold text-rose-500 hover:text-rose-600 uppercase tracking-wider"
                    >
                      ล้างทั้งหมด
                    </button>
                  )}
                  <button
                    onClick={() => setSidebarOpen(false)}
                    className="md:hidden p-1 rounded-lg hover:bg-slate-100"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* ── Sort ── */}
              <Section
                id="sort"
                icon={<ArrowUpDown className="w-4 h-4" />}
                title="เรียงตาม"
              >
                <div className="space-y-1">
                  {SORT_OPTIONS.map((opt) => (
                    <RadioBtn
                      key={opt.value}
                      active={sort === opt.value}
                      label={opt.label}
                      onClick={() => setSort(opt.value)}
                    />
                  ))}
                </div>
              </Section>

              {/* ── Tour Type ── */}
              <Section
                id="type"
                icon={<Tag className="w-4 h-4" />}
                title="ประเภททัวร์"
              >
                <div className="space-y-1">
                  {TOUR_TYPES.map((t) => (
                    <RadioBtn
                      key={t.value}
                      active={tourType === t.value}
                      label={t.label}
                      onClick={() => setTourType(t.value)}
                    />
                  ))}
                </div>
              </Section>

              {/* ── Region ── */}
              <Section
                id="region"
                icon={<Compass className="w-4 h-4" />}
                title="ภาค"
              >
                <div className="space-y-1">
                  <RadioBtn
                    active={!region}
                    label="ทั้งหมด"
                    onClick={() => {
                      setRegion("");
                      setProvince("");
                    }}
                  />
                  {REGIONS.map((r) => (
                    <RadioBtn
                      key={r.value}
                      active={region === r.value}
                      label={r.label}
                      onClick={() => {
                        setRegion(r.value);
                        setProvince("");
                      }}
                      count={
                        allTours.filter((t: any) => t.region === r.value).length
                      }
                    />
                  ))}
                </div>

                {/* Province (shows when region selected) */}
                {region && filteredProvinces.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> จังหวัด
                    </p>
                    <div className="space-y-1 max-h-40 overflow-y-auto">
                      <RadioBtn
                        active={!province}
                        label="ทั้งหมด"
                        onClick={() => setProvince("")}
                      />
                      {filteredProvinces
                        .filter((p) =>
                          allTours.some((t: any) => t.province === p.value),
                        )
                        .map((p) => (
                          <RadioBtn
                            key={p.value}
                            active={province === p.value}
                            label={p.name}
                            onClick={() => setProvince(p.value)}
                            count={
                              allTours.filter(
                                (t: any) => t.province === p.value,
                              ).length
                            }
                          />
                        ))}
                    </div>
                  </div>
                )}
              </Section>

              {/* ── Price ── */}
              <Section
                id="price"
                icon={<DollarSign className="w-4 h-4" />}
                title="ช่วงราคา"
              >
                <div className="space-y-1">
                  {PRICE_RANGES.map((pr, idx) => (
                    <RadioBtn
                      key={idx}
                      active={priceRange === idx}
                      label={pr.label}
                      onClick={() => setPriceRange(idx)}
                    />
                  ))}
                </div>
              </Section>

              {/* ── Rating ── */}
              <Section
                id="rating"
                icon={<Star className="w-4 h-4" />}
                title="คะแนนรีวิว"
              >
                <div className="space-y-1">
                  {RATING_OPTIONS.map((r, idx) => (
                    <RadioBtn
                      key={idx}
                      active={minRating === r.min}
                      label={r.label}
                      onClick={() => setMinRating(r.min)}
                    />
                  ))}
                </div>
              </Section>

              {/* ── Category ── */}
              <Section
                id="category"
                icon={<Compass className="w-4 h-4" />}
                title="หมวดหมู่"
              >
                <div className="space-y-1">
                  <RadioBtn
                    active={!category}
                    label="ทั้งหมด"
                    onClick={() => setCategory("")}
                  />
                  {CATEGORIES.map((c) => (
                    <RadioBtn
                      key={c.value}
                      active={category === c.value}
                      label={c.label}
                      onClick={() => setCategory(c.value)}
                      count={
                        allTours.filter((t: any) => t.category === c.value)
                          .length
                      }
                    />
                  ))}
                </div>
              </Section>

              {/* Mobile apply button */}
              <button
                onClick={() => setSidebarOpen(false)}
                className="md:hidden w-full mt-6 py-3 bg-teal-600 text-white font-bold rounded-xl text-sm shadow-md"
              >
                แสดง {filteredTours.length} ผลลัพธ์
              </button>
            </div>
          </aside>

          {/* ═══ Main Content ═══ */}
          <main className="flex-1 min-w-0">
            {/* Active Filters Tags */}
            {activeFilterCount > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {region && (
                  <FilterTag
                    label={
                      REGIONS.find((r) => r.value === region)?.label || region
                    }
                    onRemove={() => {
                      setRegion("");
                      setProvince("");
                    }}
                  />
                )}
                {province && (
                  <FilterTag
                    label={
                      THAI_PROVINCES.find((p) => p.value === province)?.name ||
                      province
                    }
                    onRemove={() => setProvince("")}
                  />
                )}
                {tourType && (
                  <FilterTag
                    label={
                      TOUR_TYPES.find((t) => t.value === tourType)?.label ||
                      tourType
                    }
                    onRemove={() => setTourType("")}
                  />
                )}
                {category && (
                  <FilterTag
                    label={
                      CATEGORIES.find((c) => c.value === category)?.label ||
                      category
                    }
                    onRemove={() => setCategory("")}
                  />
                )}
                {priceRange > 0 && (
                  <FilterTag
                    label={PRICE_RANGES[priceRange].label}
                    onRemove={() => setPriceRange(0)}
                  />
                )}
                {minRating > 0 && (
                  <FilterTag
                    label={`★ ${minRating}+`}
                    onRemove={() => setMinRating(0)}
                  />
                )}
              </div>
            )}

            {/* ── Results ── */}
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div
                    key={i}
                    className="h-[400px] rounded-2xl bg-white animate-pulse border border-slate-100 shadow-sm"
                  >
                    <div className="h-56 bg-slate-100 rounded-t-2xl" />
                    <div className="p-5 space-y-3">
                      <div className="h-4 bg-slate-100 w-3/4 rounded" />
                      <div className="h-3 bg-slate-100 w-1/2 rounded" />
                      <div className="h-6 bg-slate-100 w-1/3 rounded mt-8" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="text-center py-16 bg-rose-50 rounded-2xl border border-rose-100">
                <p className="text-rose-600 font-bold">เกิดข้อผิดพลาด</p>
              </div>
            ) : filteredTours.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-slate-100 shadow-sm">
                <Search className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                <p className="font-bold text-slate-400 text-lg">
                  ไม่พบทัวร์ที่ตรงกับตัวกรอง
                </p>
                <p className="text-sm text-slate-300 mt-1">
                  ลองเปลี่ยนเงื่อนไขการค้นหาดูนะ
                </p>
                <button
                  onClick={clearAll}
                  className="mt-4 px-6 py-2 bg-teal-600 text-white text-sm font-bold rounded-xl hover:bg-teal-700 transition shadow-md"
                >
                  ล้างตัวกรองทั้งหมด
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredTours.map((tour) => (
                  <TourCard key={tour.id} tour={tour} />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

// ─── Filter Tag Component ──────────────────────────
function FilterTag({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-teal-50 text-teal-700 text-xs font-bold rounded-full border border-teal-200 group shadow-sm">
      {label}
      <button
        onClick={onRemove}
        className="ml-0.5 w-4 h-4 rounded-full bg-teal-200 text-teal-600 flex items-center justify-center hover:bg-teal-300 transition"
      >
        <X className="w-2.5 h-2.5" />
      </button>
    </span>
  );
}
