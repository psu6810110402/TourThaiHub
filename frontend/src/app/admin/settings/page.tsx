/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/lib/admin.api";
import {
  Loader2,
  Search,
  Calendar,
  Layers,
  Sparkles,
  ArrowUpRight,
  ScrollText,
  ShieldAlert,
} from "lucide-react";

export default function AdminAuditLogPage() {
  const [auditPage, setAuditPage] = useState(1);

  // ── บันทึกกิจกรรม ─────────────────────────────────────────────
  const { data: auditData, isLoading: loadingAudit } = useQuery({
    queryKey: ["admin", "audit-logs", auditPage],
    queryFn: () => adminApi.getAuditLogs({ page: auditPage, limit: 15 }),
  });

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2.5 md:gap-3 mb-1">
          <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-slate-900 flex items-center justify-center">
            <ScrollText className="w-4 h-4 md:w-5 md:h-5 text-teal-400" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
            บันทึกกิจกรรม
          </h1>
        </div>
        <p className="text-slate-500 mt-1 md:mt-2 ml-[46px] md:ml-[52px] text-xs md:text-sm italic">
          "ตรวจสอบการดำเนินการทั้งหมดในระบบ (Audit Logs)"
        </p>
      </div>

      {/* ─── บันทึกกิจกรรม (Audit Logs) ─── */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-3 md:p-4 border-b border-slate-100 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-amber-500" />
          <span className="text-[10px] md:text-sm font-semibold text-slate-700">
            ข้อมูลส่วนบุคคลถูกซ่อนโดยอัตโนมัติ (PII Masking)
          </span>
        </div>
        
        {/* Desktop View */}
        <div className="hidden md:block overflow-x-auto">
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
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2" /> กำลังโหลดบันทึก...
                  </td>
                </tr>
              ) : auditData?.data?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    ยังไม่มีบันทึกกิจกรรม
                  </td>
                </tr>
              ) : (
                auditData?.data?.map((log: any) => (
                  <tr key={log.id} className="hover:bg-slate-50/80">
                    <td className="px-6 py-3 text-xs text-slate-500">
                      {new Date(log.createdAt).toLocaleString("th-TH")}
                    </td>
                    <td className="px-6 py-3 font-medium text-slate-900">
                      {log.actor ? `${log.actor.firstName} (${log.actor.email})` : "ระบบ"}
                    </td>
                    <td className="px-6 py-3">
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-slate-600">
                      {log.entityType} <span className="text-xs text-slate-400">({log.entityId.substring(0, 8)}...)</span>
                    </td>
                    <td className="px-6 py-3 text-xs text-slate-400 max-w-[200px] truncate">
                      {log.afterData ? JSON.stringify(log.afterData).substring(0, 60) + "..." : "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile View */}
        <div className="md:hidden divide-y divide-slate-100">
          {loadingAudit ? (
            <div className="px-6 py-12 text-center text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2" />
            </div>
          ) : auditData?.data?.length === 0 ? (
            <div className="px-6 py-12 text-center text-slate-400">ยังไม่มีบันทึกกิจกรรม</div>
          ) : (
            auditData?.data?.map((log: any) => (
              <div key={log.id} className="p-3.5 space-y-2 hover:bg-slate-50/50 transition-colors">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[9px] font-bold text-slate-400 flex items-center gap-1">
                    <Calendar size={10} />
                    {new Date(log.createdAt).toLocaleString("th-TH")}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest bg-slate-100 text-slate-600 border border-slate-200">
                    {log.action}
                  </span>
                </div>
                <div className="text-[11px] font-bold text-slate-900 flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                  {log.actor ? log.actor.email : "ระบบ (System)"}
                </div>
                <div className="text-[9px] text-slate-500 font-medium bg-slate-50 px-2 py-1 rounded inline-block border border-slate-100">
                  {log.entityType} <span className="opacity-40 ml-1">#{log.entityId.substring(0, 8)}</span>
                </div>
                {log.afterData && (
                  <div className="text-[9px] text-slate-400 bg-slate-50/50 p-2 rounded truncate font-mono border border-slate-100/50">
                    {JSON.stringify(log.afterData)}
                  </div>
                )}
              </div>
            ))
          )}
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
    </div>
  );
}
