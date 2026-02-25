"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { adminApi } from "@/lib/admin.api";
import toast from "react-hot-toast";
import { ArrowLeft, Loader2, Zap, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function CreatePromotionPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<
    "PERCENTAGE" | "FIXED_AMOUNT"
  >("FIXED_AMOUNT");
  const [discountValue, setDiscountValue] = useState("");
  const [maxDiscount, setMaxDiscount] = useState("");
  const [minSpend, setMinSpend] = useState("0");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [maxUses, setMaxUses] = useState("");

  const createMutation = useMutation({
    mutationFn: adminApi.createPromotion,
    onSuccess: () => {
      toast.success("สร้างโค้ดส่วนลดเรียบร้อยแล้ว!");
      router.push("/admin/promotions");
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "ไม่สามารถสร้างโค้ดส่วนลดได้");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      code: code.toUpperCase(),
      discountType,
      discountValue: parseFloat(discountValue),
      maxDiscount: maxDiscount ? parseFloat(maxDiscount) : undefined,
      minSpend: parseFloat(minSpend),
      startDate,
      endDate,
      maxUses: maxUses ? parseInt(maxUses) : undefined,
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/promotions"
          className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">สร้างโค้ดส่วนลด</h1>
          <p className="text-slate-500 text-sm">
            ตั้งค่าแคมเปญส่วนลดใหม่สำหรับการตลาด
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 space-y-6"
      >
        {/* โค้ดส่วนลด */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            โค้ดส่วนลด
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Zap className="w-4 h-4 text-amber-500" />
            </div>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="block w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 text-sm font-mono uppercase bg-slate-50 focus:bg-white"
              placeholder="เช่น SUMMER2026"
              required
            />
          </div>
        </div>

        {/* ประเภทและมูลค่าส่วนลด */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              ประเภทส่วนลด
            </label>
            <select
              value={discountType}
              onChange={(e) =>
                setDiscountType(e.target.value as "PERCENTAGE" | "FIXED_AMOUNT")
              }
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 bg-slate-50 focus:bg-white"
            >
              <option value="FIXED_AMOUNT">ลดเป็นจำนวนเงิน (฿)</option>
              <option value="PERCENTAGE">ลดเป็นเปอร์เซ็นต์ (%)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              มูลค่าส่วนลด
            </label>
            <input
              type="number"
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 bg-slate-50 focus:bg-white"
              placeholder={
                discountType === "PERCENTAGE" ? "เช่น 15" : "เช่น 500"
              }
              min="0"
              step="0.01"
              required
            />
          </div>
        </div>

        {/* ส่วนลดสูงสุดและยอดขั้นต่ำ */}
        <div className="grid grid-cols-2 gap-4">
          {discountType === "PERCENTAGE" && (
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                ส่วนลดสูงสุด (฿)
              </label>
              <input
                type="number"
                value={maxDiscount}
                onChange={(e) => setMaxDiscount(e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 bg-slate-50 focus:bg-white"
                placeholder="เช่น 1000"
                min="0"
                step="0.01"
              />
            </div>
          )}
          <div className={discountType === "PERCENTAGE" ? "" : "col-span-2"}>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              ยอดสั่งซื้อขั้นต่ำ (฿)
            </label>
            <input
              type="number"
              value={minSpend}
              onChange={(e) => setMinSpend(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 bg-slate-50 focus:bg-white"
              placeholder="เช่น 3000"
              min="0"
              step="0.01"
              required
            />
          </div>
        </div>

        {/* ช่วงวันที่ */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              วันเริ่มต้น
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 bg-slate-50 focus:bg-white"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              วันสิ้นสุด
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 bg-slate-50 focus:bg-white"
              required
            />
          </div>
        </div>

        {/* จำนวนครั้งที่ใช้ได้ */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            จำนวนครั้งที่ใช้ได้ (เว้นว่างไว้ = ไม่จำกัด)
          </label>
          <input
            type="number"
            value={maxUses}
            onChange={(e) => setMaxUses(e.target.value)}
            className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 bg-slate-50 focus:bg-white"
            placeholder="เช่น 100"
            min="1"
          />
        </div>

        <button
          type="submit"
          disabled={createMutation.isPending}
          className="w-full flex justify-center items-center gap-2 py-3.5 px-4 rounded-xl text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 transition-all disabled:opacity-70 shadow-lg shadow-slate-900/20"
        >
          {createMutation.isPending ? (
            <>
              <Loader2 className="animate-spin h-5 w-5" />
              กำลังสร้าง...
            </>
          ) : (
            <>
              สร้างโค้ดส่วนลด
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
