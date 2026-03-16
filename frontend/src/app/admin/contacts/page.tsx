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
  ArrowRight,
  User,
} from "lucide-react";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";

const SUBJECTS = [
  "สอบถามข้อมูลทั่วไป",
  "แจ้งปัญหาการจอง",
  "แจ้งปัญหาการชำระเงิน",
  "ข้อเสนอแนะ/ติชม",
  "อื่นๆ",
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

export default function AdminContactsPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [subjectFilter, setSubjectFilter] = useState<string>("");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  const [safetyModal, setSafetyModal] = useState<{
    isOpen: boolean;
    id: string | null;
  }>({
    isOpen: false,
    id: null,
  });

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
      toast.success("อัปเดตสถานะเป้าหมายเรียบร้อยแล้ว ✅");
      setSafetyModal({ isOpen: false, id: null });
    },
    onError: () => toast.error("ไม่สามารถอัปเดตสถานะได้"),
  });

  const handleResolve = (id: string) => {
    setSafetyModal({ isOpen: true, id });
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="space-y-8 pb-20"
    >
      {/* Header Section */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">
            จัดการข้อความติดต่อ
          </h1>
          <p className="text-slate-500 mt-2 font-medium flex items-center gap-2">
            <span className="w-2 h-2 bg-teal-500 rounded-full animate-pulse" />
            ติดตามและแก้ไขปัญหาจากลูกค้า เรียงตามรายการล่าสุด
          </p>
        </div>
      </motion.div>

      {/* Modern Filters Area */}
      <motion.div variants={itemVariants} className="bg-white p-8 rounded-[2.5rem] shadow-[0_2px_40px_rgba(0,0,0,0.02)] border border-slate-100 flex flex-wrap items-end gap-6">
        <div className="flex flex-col gap-2 min-w-[200px]">
          <label className="text-sm font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
            <Filter className="w-3.5 h-3.5" /> สถานะ
          </label>
          <select
            className="w-full bg-slate-50 border-transparent border focus:bg-white focus:border-teal-500/20 rounded-2xl px-5 py-3.5 text-sm font-bold outline-none transition-all appearance-none cursor-pointer"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">ทุกสถานะ</option>
            <option value="PENDING">รอดำเนินการ (NEW)</option>
            <option value="RESOLVED">สำเร็จแล้ว</option>
          </select>
        </div>

        <div className="flex flex-col gap-2 min-w-[220px]">
          <label className="text-sm font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
            <MessageSquare className="w-3.5 h-3.5" /> หัวข้อหลัก
          </label>
          <select
            className="w-full bg-slate-50 border-transparent border focus:bg-white focus:border-teal-500/20 rounded-2xl px-5 py-3.5 text-sm font-bold outline-none transition-all appearance-none cursor-pointer"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
          >
            <option value="">ทุกหัวข้อ</option>
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5" /> วันที่เริ่มต้น
          </label>
          <input
            type="date"
            className="bg-slate-50 border-transparent border focus:bg-white focus:border-teal-500/20 rounded-2xl px-5 py-3.5 text-sm font-bold outline-none transition-all"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5" /> ถึงวันที่
          </label>
          <input
            type="date"
            className="bg-slate-50 border-transparent border focus:bg-white focus:border-teal-500/20 rounded-2xl px-5 py-3.5 text-sm font-bold outline-none transition-all"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        {(statusFilter || subjectFilter || startDate || endDate) && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setStatusFilter("");
              setSubjectFilter("");
              setStartDate("");
              setEndDate("");
            }}
            className="h-[52px] px-6 bg-slate-100 text-slate-500 hover:text-red-500 rounded-2xl font-black text-xs uppercase tracking-widest transition-all"
          >
            ล้างตัวกรอง
          </motion.button>
        )}
      </motion.div>

      {/* Dynamic List Section */}
      <AnimatePresence mode="popLayout">
        {isLoading ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-40 flex flex-col items-center gap-4"
          >
            <Loader2 className="w-12 h-12 animate-spin text-teal-500 opacity-20" />
            <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">กำลังโหลดข้อความ...</p>
          </motion.div>
        ) : data?.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-40 flex flex-col items-center gap-6"
          >
            <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center border border-slate-100 shadow-inner">
              <MessageSquare className="w-10 h-10 text-slate-200" />
            </div>
            <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">ไม่พบข้อความที่คุณค้นหา</p>
          </motion.div>
        ) : (
          <motion.div 
            layout
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8"
          >
            {data?.map((msg: any) => (
              <motion.div
                key={msg.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ y: -8 }}
                className="group bg-white rounded-[2.5rem] border border-slate-100 shadow-[0_4px_30px_rgba(0,0,0,0.03)] hover:shadow-2xl hover:shadow-teal-500/10 hover:border-teal-100 transition-all duration-500 flex flex-col overflow-hidden h-full"
              >
                {/* Visual Header */}
                <div className="p-8 pb-4 flex justify-between items-start">
                  <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ring-1 ${msg.status === "RESOLVED" ? "bg-emerald-50 text-emerald-600 ring-emerald-100" : "bg-orange-50 text-orange-600 ring-orange-100 animate-pulse"}`}>
                    {msg.status === "RESOLVED" ? "RESOLVED" : "PENDING"}
                  </div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">
                    REF: {msg.id.slice(-6).toUpperCase()}
                  </div>
                </div>

                <div className="px-8 pb-8 flex-1 flex flex-col">
                  {/* User Profile */}
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                      <User className="text-slate-400 w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-black text-lg text-slate-900 leading-tight">
                        {msg.firstName} {msg.lastName}
                      </h3>
                      <p className="text-xs font-bold text-teal-600 uppercase tracking-widest mt-0.5">
                        {msg.subject}
                      </p>
                    </div>
                  </div>

                  {/* Message Bubble */}
                  <div className="flex-1 relative mb-6">
                    <div className="absolute -left-2 top-0 w-1 h-full bg-teal-500/20 rounded-full" />
                    <p className="text-base text-slate-600 leading-relaxed pl-4 line-clamp-4 group-hover:line-clamp-none transition-all italic font-medium">
                      "{msg.message}"
                    </p>
                  </div>

                  {/* Contact Info Chips */}
                  <div className="space-y-2 mb-8">
                    <div className="flex items-center gap-3 text-sm font-bold text-slate-400 hover:text-slate-900 transition-colors">
                      <Mail className="w-4 h-4" />
                      {msg.email}
                    </div>
                    {msg.phone && (
                      <div className="flex items-center gap-3 text-sm font-bold text-slate-400 hover:text-slate-900 transition-colors">
                        <Phone className="w-4 h-4" />
                        {msg.phone}
                      </div>
                    )}
                  </div>

                  {/* Action Button */}
                  {msg.status !== "RESOLVED" ? (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleResolve(msg.id)}
                      className="w-full py-5 bg-slate-900 hover:bg-teal-600 text-white rounded-3xl text-sm font-black uppercase tracking-[0.2em] transition-all shadow-xl shadow-slate-900/10 flex items-center justify-center gap-3 group/btn"
                    >
                      จัดการสำเร็จแล้ว
                      <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-2 transition-transform" />
                    </motion.button>
                  ) : (
                    <div className="w-full py-5 bg-slate-50 border border-slate-100 text-slate-400 rounded-3xl text-sm font-black uppercase tracking-[0.2em] text-center flex items-center justify-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      SUCCESS
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmationModal
        isOpen={safetyModal.isOpen}
        onClose={() => setSafetyModal({ isOpen: false, id: null })}
        onConfirm={() => {
          if (safetyModal.id) {
            updateStatusMutation.mutate({ id: safetyModal.id, status: "RESOLVED" });
          }
        }}
        title="ทำเครื่องหมายว่าสำเร็จ?"
        description="คุณตรวจสอบและดำเนินการเรื่องนี้เรียบร้อยแล้วใช่หรือไม่? สถานะจะถูกเปลี่ยนเป็น RESOLVED ทันที"
        confirmText="ยืนยันการทำรายการ"
        type="success"
        isLoading={updateStatusMutation.isPending}
      />
    </motion.div>
  );
}
