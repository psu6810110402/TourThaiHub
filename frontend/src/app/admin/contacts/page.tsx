/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { contactApi } from "@/lib/api";
import {
  Loader2,
  Mail,
  Phone,
  Calendar,
  CheckCircle2,
  Clock,
  Filter,
  MessageSquare,
} from "lucide-react";
import toast from "react-hot-toast";

const SUBJECTS = [
  "สอบถามข้อมูลทั่วไป",
  "แจ้งปัญหาการจอง",
  "แจ้งปัญหาการชำระเงิน",
  "ข้อเสนอแนะ/ติชม",
  "อื่นๆ",
];

export default function AdminContactsPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [subjectFilter, setSubjectFilter] = useState<string>("");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  const { data, isLoading } = useQuery({
    queryKey: [
      "admin",
      "contacts",
      { status: statusFilter, subject: subjectFilter, startDate, endDate },
    ],
    queryFn: () =>
      contactApi.getAdminMessages(
        statusFilter || undefined,
        subjectFilter || undefined,
        startDate || undefined,
        endDate || undefined,
      ),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      contactApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "contacts"] });
      toast.success("อัปเดตสถานะเป้าหมายเรียบร้อยแล้ว");
    },
    onError: () => toast.error("ไม่สามารถอัปเดตสถานะได้"),
  });

  const handleResolve = (id: string) => {
    if (confirm("ยืนยันว่าดำเนินการเรื่องนี้สำเร็จแล้วใช่หรือไม่?")) {
      updateStatusMutation.mutate({ id, status: "RESOLVED" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            จัดการข้อความติดต่อ
          </h1>
          <p className="text-slate-500 mt-1">
            ติดตามและคัดกรองข้อความจากลูกค้า เรียงตามรายการล่าสุด
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex flex-col md:flex-row flex-wrap gap-6 items-end">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Filter className="w-3 h-3" /> สถานะ
            </label>
            <select
              className="text-sm border border-slate-200 rounded-xl py-2.5 px-4 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 bg-slate-50 min-w-[140px] transition-all"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">ทุกสถานะ</option>
              <option value="PENDING">รอดำเนินการ</option>
              <option value="RESOLVED">สำเร็จแล้ว</option>
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <MessageSquare className="w-3 h-3" /> หัวข้อ
            </label>
            <select
              className="text-sm border border-slate-200 rounded-xl py-2.5 px-4 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 bg-slate-50 min-w-[160px] transition-all"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
            >
              <option value="">ทุกหัวข้อ</option>
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3 h-3" /> ตั้งแต่วันที่
            </label>
            <input
              type="date"
              className="text-sm border border-slate-200 rounded-xl py-2.5 px-4 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 bg-slate-50 transition-all font-medium"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3 h-3" /> ถึงวันที่
            </label>
            <input
              type="date"
              className="text-sm border border-slate-200 rounded-xl py-2.5 px-4 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 bg-slate-50 transition-all font-medium"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          {(statusFilter || subjectFilter || startDate || endDate) && (
            <button
              onClick={() => {
                setStatusFilter("");
                setSubjectFilter("");
                setStartDate("");
                setEndDate("");
              }}
              className="h-[42px] px-4 text-xs text-emerald-600 hover:text-white hover:bg-emerald-600 border border-emerald-100 hover:border-emerald-600 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
            >
              ล้างตัวกรอง
            </button>
          )}
        </div>
      </div>

      {/* Card Grid */}
      {isLoading ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-20 text-center">
          <Loader2 className="w-10 h-10 animate-spin mx-auto mb-4 text-emerald-500" />
          <p className="text-slate-500 font-medium whitespace-nowrap">
            กำลังโหลดข้อมูลข้อความติดต่อ...
          </p>
        </div>
      ) : data?.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-20 text-center">
          <MessageSquare className="w-12 h-12 mx-auto mb-4 text-slate-200" />
          <p className="text-slate-500 font-medium">ไม่พบข้อมูลข้อความติดต่อ</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data?.map((msg: any) => (
            <div
              key={msg.id}
              className="group bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all duration-300 flex flex-col overflow-hidden"
            >
              {/* Card Header */}
              <div className="p-5 border-b border-slate-50 flex justify-between items-start gap-4 bg-slate-50/30">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    หัวข้อที่ติดต่อ
                  </span>
                  <span className="text-sm font-bold text-slate-700">
                    {msg.subject}
                  </span>
                </div>
                {msg.status === "RESOLVED" ? (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-green-100 text-green-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> สำเร็จ
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 flex items-center gap-1 animate-pulse">
                    <Clock className="w-3 h-3" /> รอ
                  </span>
                )}
              </div>

              {/* Card Body - Message */}
              <div className="p-5 flex-grow bg-white">
                <div className="flex gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center shrink-0 border border-emerald-100">
                    <span className="text-emerald-600 font-bold uppercase">
                      {msg.firstName.charAt(0)}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-slate-900 leading-tight">
                      {msg.firstName} {msg.lastName}
                    </span>
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Calendar className="w-2.5 h-2.5" />
                      {new Date(msg.createdAt).toLocaleString("th-TH", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </span>
                  </div>
                </div>
                <div className="relative">
                  <blockquote className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-xl border-l-4 border-emerald-500/30 italic font-medium">
                    "{msg.message}"
                  </blockquote>
                </div>
              </div>

              {/* Card Footer - Contact Info & Actions */}
              <div className="px-5 py-4 bg-slate-50/50 border-t border-slate-100 mt-auto">
                <div className="flex flex-col gap-2 mb-4">
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {msg.email}
                  </div>
                  {msg.phone && (
                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {msg.phone}
                    </div>
                  )}
                </div>

                {msg.status !== "RESOLVED" ? (
                  <button
                    onClick={() => handleResolve(msg.id)}
                    className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-emerald-500/20 active:scale-[0.98]"
                  >
                    ทำเครื่องหมายว่าสำเร็จแล้ว
                  </button>
                ) : (
                  <div className="w-full py-2.5 bg-slate-100 text-slate-400 rounded-xl text-xs font-bold text-center cursor-default">
                    ดำเนินการเรียบร้อยแล้ว
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
