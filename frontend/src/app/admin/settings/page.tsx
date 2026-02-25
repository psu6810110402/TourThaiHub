"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/admin.api";
import {
  Loader2,
  Plus,
  Trash2,
  ScrollText,
  ShieldAlert,
  Cookie,
} from "lucide-react";
import toast from "react-hot-toast";

export default function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"allergies" | "audit">(
    "allergies",
  );
  const [newAllergyName, setNewAllergyName] = useState("");
  const [newAllergyDesc, setNewAllergyDesc] = useState("");
  const [auditPage, setAuditPage] = useState(1);

  // ── ข้อมูลอาการแพ้ ─────────────────────────────────────────────
  const { data: allergies, isLoading: loadingAllergies } = useQuery({
    queryKey: ["admin", "allergies"],
    queryFn: adminApi.getAllergies,
    enabled: activeTab === "allergies",
  });

  const createAllergyMutation = useMutation({
    mutationFn: adminApi.createAllergy,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "allergies"] });
      setNewAllergyName("");
      setNewAllergyDesc("");
      toast.success("เพิ่มหมวดหมู่เรียบร้อยแล้ว");
    },
  });

  const deleteAllergyMutation = useMutation({
    mutationFn: adminApi.deleteAllergy,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "allergies"] });
      toast.success("ลบหมวดหมู่เรียบร้อยแล้ว");
    },
  });

  // ── บันทึกกิจกรรม ─────────────────────────────────────────────
  const { data: auditData, isLoading: loadingAudit } = useQuery({
    queryKey: ["admin", "audit-logs", auditPage],
    queryFn: () => adminApi.getAuditLogs({ page: auditPage, limit: 15 }),
    enabled: activeTab === "audit",
  });

  const tabs = [
    { key: "allergies" as const, label: "ข้อมูลหลัก", icon: Cookie },
    { key: "audit" as const, label: "บันทึกกิจกรรม", icon: ScrollText },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
          ตั้งค่าระบบ
        </h1>
        <p className="text-slate-500 mt-1">
          จัดการข้อมูลหลัก และตรวจสอบบันทึกกิจกรรมของระบบ
        </p>
      </div>

      {/* แท็บนำทาง */}
      <div className="flex gap-2 bg-white p-1.5 rounded-xl shadow-sm border border-slate-200 w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.key
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* ─── ข้อมูลหลัก (อาการแพ้/ข้อจำกัดอาหาร) ─── */}
      {activeTab === "allergies" && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6">
          <h2 className="text-lg font-bold text-slate-900">
            หมวดหมู่อาการแพ้ / ข้อจำกัดอาหาร
          </h2>

          {/* เพิ่มรายการใหม่ */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newAllergyName) return;
              createAllergyMutation.mutate({
                name: newAllergyName,
                description: newAllergyDesc || undefined,
              });
            }}
            className="flex gap-3 items-end"
          >
            <div className="flex-1">
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                ชื่อ
              </label>
              <input
                type="text"
                value={newAllergyName}
                onChange={(e) => setNewAllergyName(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 bg-slate-50"
                placeholder="เช่น อาหารทะเล"
                required
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                คำอธิบาย (ไม่บังคับ)
              </label>
              <input
                type="text"
                value={newAllergyDesc}
                onChange={(e) => setNewAllergyDesc(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 bg-slate-50"
                placeholder="คำอธิบายสั้นๆ"
              />
            </div>
            <button
              type="submit"
              disabled={createAllergyMutation.isPending}
              className="px-5 py-2.5 bg-slate-900 text-white text-sm font-semibold rounded-xl hover:bg-slate-800 transition-colors flex items-center gap-2 shrink-0"
            >
              <Plus className="w-4 h-4" /> เพิ่ม
            </button>
          </form>

          {/* รายการ */}
          {loadingAllergies ? (
            <div className="text-center py-8 text-slate-400">
              <Loader2 className="w-5 h-5 animate-spin mx-auto" />
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {allergies?.map((allergy: any) => (
                <div
                  key={allergy.id}
                  className="flex items-center justify-between py-3 group"
                >
                  <div>
                    <span className="font-medium text-slate-900">
                      {allergy.name}
                    </span>
                    {allergy.description && (
                      <span className="text-sm text-slate-400 ml-3">
                        {allergy.description}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      if (confirm(`ต้องการลบ "${allergy.name}" หรือไม่?`))
                        deleteAllergyMutation.mutate(allergy.id);
                    }}
                    className="p-2 rounded-lg hover:bg-red-50 text-slate-300 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─── บันทึกกิจกรรม (Audit Logs) ─── */}
      {activeTab === "audit" && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-500" />
            <span className="text-sm font-semibold text-slate-700">
              ข้อมูลส่วนบุคคลถูกซ่อนโดยอัตโนมัติ (PII Masking)
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3">เวลา</th>
                  <th className="px-6 py-3">ผู้ดำเนินการ</th>
                  <th className="px-6 py-3">การกระทำ</th>
                  <th className="px-6 py-3">เอนทิตี้</th>
                  <th className="px-6 py-3">รายละเอียด</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loadingAudit ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-12 text-center text-slate-500"
                    >
                      <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2" />{" "}
                      กำลังโหลดบันทึก...
                    </td>
                  </tr>
                ) : auditData?.data?.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-12 text-center text-slate-400"
                    >
                      ยังไม่มีบันทึกกิจกรรม
                    </td>
                  </tr>
                ) : (
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  auditData?.data?.map((log: any) => (
                    <tr key={log.id} className="hover:bg-slate-50/80">
                      <td className="px-6 py-3 text-xs text-slate-500">
                        {new Date(log.createdAt).toLocaleString("th-TH")}
                      </td>
                      <td className="px-6 py-3 font-medium text-slate-900">
                        {log.actor
                          ? `${log.actor.firstName} (${log.actor.email})`
                          : "ระบบ"}
                      </td>
                      <td className="px-6 py-3">
                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                          {log.action}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-slate-600">
                        {log.entityType}{" "}
                        <span className="text-xs text-slate-400">
                          ({log.entityId.substring(0, 8)}...)
                        </span>
                      </td>
                      <td className="px-6 py-3 text-xs text-slate-400 max-w-[200px] truncate">
                        {log.afterData
                          ? JSON.stringify(log.afterData).substring(0, 60) +
                            "..."
                          : "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* การแบ่งหน้า */}
          {auditData?.meta && (
            <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex items-center justify-between">
              <span className="text-sm text-slate-500">
                หน้า {auditData.meta.page} จาก {auditData.meta.totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  disabled={auditPage <= 1}
                  onClick={() => setAuditPage(auditPage - 1)}
                  className="px-3 py-1 bg-white border border-slate-200 hover:bg-slate-50 rounded text-sm disabled:opacity-50"
                >
                  ก่อนหน้า
                </button>
                <button
                  disabled={auditPage >= (auditData.meta.totalPages || 1)}
                  onClick={() => setAuditPage(auditPage + 1)}
                  className="px-3 py-1 bg-white border border-slate-200 hover:bg-slate-50 rounded text-sm disabled:opacity-50"
                >
                  ถัดไป
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
