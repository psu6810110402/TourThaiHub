"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/admin.api";
import {
  Loader2,
  Plus,
  Zap,
  Trash2,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

export default function AdminPromotionsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");

  const { data: promotions, isLoading } = useQuery({
    queryKey: ["admin", "promotions"],
    queryFn: () => adminApi.getPromotions(),
  });

  const toggleMutation = useMutation({
    mutationFn: (id: string) => adminApi.togglePromotion(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "promotions"] });
      toast.success("อัปเดตสถานะเรียบร้อยแล้ว");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deletePromotion(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "promotions"] });
      toast.success("ลบโปรโมชั่นเรียบร้อยแล้ว");
    },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const filtered = promotions?.filter((p: any) =>
    p.code.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            โปรโมชั่น
          </h1>
          <p className="text-slate-500 mt-1">
            จัดการโค้ดส่วนลดและติดตามแคมเปญการตลาด
          </p>
        </div>
        <Link
          href="/admin/promotions/create"
          className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-colors font-medium text-sm shadow-lg shadow-slate-900/20"
        >
          <Plus className="w-4 h-4" /> สร้างโค้ดส่วนลด
        </Link>
      </div>

      {/* ค้นหา */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <input
          type="text"
          placeholder="ค้นหาตามโค้ด..."
          className="w-full max-w-xs px-4 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* ตาราง */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">โค้ด</th>
                <th className="px-6 py-4">ส่วนลด</th>
                <th className="px-6 py-4">ยอดขั้นต่ำ</th>
                <th className="px-6 py-4">การใช้งาน</th>
                <th className="px-6 py-4">ช่วงเวลา</th>
                <th className="px-6 py-4">สถานะ</th>
                <th className="px-6 py-4 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-teal-500" />
                    กำลังโหลดโปรโมชั่น...
                  </td>
                </tr>
              ) : filtered?.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    ไม่พบโค้ดส่วนลด
                  </td>
                </tr>
              ) : (
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                filtered?.map((promo: any) => {
                  const isExpired = new Date(promo.endDate) < new Date();
                  const isMaxed =
                    promo.maxUses && promo.usedCount >= promo.maxUses;
                  const usagePercent = promo.maxUses
                    ? Math.round((promo.usedCount / promo.maxUses) * 100)
                    : null;

                  return (
                    <tr
                      key={promo.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Zap className="w-4 h-4 text-amber-500" />
                          <span className="font-mono font-bold text-slate-900">
                            {promo.code}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-slate-900">
                          {promo.discountType === "PERCENTAGE"
                            ? `${promo.discountValue}%`
                            : `฿${Number(promo.discountValue).toLocaleString()}`}
                        </span>
                        {promo.maxDiscount && (
                          <span className="text-xs text-slate-400 ml-1">
                            (สูงสุด ฿
                            {Number(promo.maxDiscount).toLocaleString()})
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        ฿{Number(promo.minSpend).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <span className="font-semibold text-slate-900">
                            {promo.usedCount} / {promo.maxUses ?? "∞"}
                          </span>
                          {usagePercent !== null && (
                            <div className="w-24 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${usagePercent >= 90 ? "bg-red-500" : usagePercent >= 70 ? "bg-amber-500" : "bg-teal-500"}`}
                                style={{
                                  width: `${Math.min(usagePercent, 100)}%`,
                                }}
                              />
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500">
                        {new Date(promo.startDate).toLocaleDateString("th-TH")}{" "}
                        — {new Date(promo.endDate).toLocaleDateString("th-TH")}
                      </td>
                      <td className="px-6 py-4">
                        {isExpired ? (
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-500">
                            หมดอายุ
                          </span>
                        ) : isMaxed ? (
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                            ใช้ครบแล้ว
                          </span>
                        ) : promo.isActive ? (
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                            ใช้งานอยู่
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700">
                            หยุดชั่วคราว
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center gap-2 justify-end">
                          <button
                            onClick={() => toggleMutation.mutate(promo.id)}
                            className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"
                            title={
                              promo.isActive ? "หยุดชั่วคราว" : "เปิดใช้งาน"
                            }
                          >
                            {promo.isActive ? (
                              <ToggleRight className="w-5 h-5 text-teal-600" />
                            ) : (
                              <ToggleLeft className="w-5 h-5" />
                            )}
                          </button>
                          <button
                            onClick={() => {
                              if (confirm("ต้องการลบโปรโมชั่นนี้?"))
                                deleteMutation.mutate(promo.id);
                            }}
                            className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
