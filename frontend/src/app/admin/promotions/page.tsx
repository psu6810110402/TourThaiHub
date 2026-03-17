/* eslint-disable @typescript-eslint/no-explicit-any */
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
  Search,
  Calendar,
  Layers,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

export default function AdminPromotionsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [safetyModal, setSafetyModal] = useState<{
    isOpen: boolean;
    id: string | null;
    type: "delete" | "toggle";
    code?: string;
  }>({
    isOpen: false,
    id: null,
    type: "toggle",
  });

  const { data: promotions, isLoading } = useQuery({
    queryKey: ["admin", "promotions"],
    queryFn: () => adminApi.getPromotions(),
  });

  const toggleMutation = useMutation({
    mutationFn: (id: string) => adminApi.togglePromotion(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "promotions"] });
      toast.success("อัปเดตสถานะโปรโมชั่นสำเร็จ! ✨");
      setSafetyModal({ isOpen: false, id: null, type: "toggle" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deletePromotion(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "promotions"] });
      toast.success("ลบโปรโมชั่นออกจากระบบแล้ว");
      setSafetyModal({ isOpen: false, id: null, type: "toggle" });
    },
  });

  const filtered = promotions?.filter((p: any) =>
    p.code.toLowerCase().includes(search.toLowerCase()),
  );

  const handleToggleAction = (promo: any) => {
    setSafetyModal({
      isOpen: true,
      id: promo.id,
      type: "toggle",
    });
  };

  const handleDeleteAction = (promo: any) => {
    setSafetyModal({
      isOpen: true,
      id: promo.id,
      type: "delete",
      code: promo.code,
    });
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
          <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
            คูปอง & โปรโมชั่น
          </h1>
          <p className="text-slate-500 mt-1 md:mt-2 font-medium flex items-center gap-2 text-xs md:text-sm">
            <Sparkles className="w-3.5 h-3.5 md:w-4 md:h-4 text-amber-500" />
            จัดการโค้ดส่วนลดและแคมเปญ
          </p>
        </div>
        <Link
          href="/admin/promotions/create"
          className="flex items-center gap-2 md:gap-3 px-6 md:px-8 py-3 md:py-4 bg-slate-900 hover:bg-teal-600 text-white font-black text-xs md:text-sm uppercase tracking-[0.15em] rounded-xl md:rounded-2xl transition-all shadow-xl shadow-slate-900/10 active:scale-95 group"
        >
          <Plus className="w-4 h-4 md:w-5 md:h-5 group-hover:rotate-90 transition-transform" />
          สร้างคูปองใหม่
        </Link>
      </motion.div>

      {/* Premium Search Filter Container */}
      <motion.div variants={itemVariants} className="bg-white p-4 md:p-6 rounded-3xl md:rounded-[2rem] shadow-[0_2px_40px_rgba(0,0,0,0.02)] border border-slate-100 flex flex-col md:flex-row gap-4 items-center z-20 relative">
        <div className="relative flex-1 w-full max-w-md group">
          <Search className="w-4 h-4 md:w-5 md:h-5 absolute left-4 md:left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-500 transition-colors" />
          <input
            type="text"
            placeholder="ค้นหาตามรหัสโค้ด..."
            className="w-full pl-11 md:pl-14 pr-4 py-2.5 md:py-3.5 rounded-xl md:rounded-2xl bg-slate-50/50 border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.01)] focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-500/5 focus:border-teal-500/30 text-sm font-bold text-slate-700 transition-all placeholder:font-medium placeholder:text-slate-400"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </motion.div>

      {/* Modern Table & Card Layout */}
      <motion.div variants={itemVariants} className="bg-white rounded-3xl md:rounded-[2.5rem] shadow-[0_4px_40px_rgba(0,0,0,0.03)] border border-slate-100 overflow-hidden">
        {/* Desktop View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">รหัสคูปอง</th>
                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">ส่วนลด</th>
                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">ขั้นต่ำ</th>
                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">การใช้งาน</th>
                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">ระยะเวลา</th>
                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">สถานะ</th>
                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest text-right">แอคชั่น</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-8 py-20 text-center">
                    <Loader2 className="w-10 h-10 animate-spin mx-auto mb-4 text-teal-500 opacity-20" />
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">กำลังโหลดข้อมูล...</p>
                  </td>
                </tr>
              ) : filtered?.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-8 py-20 text-center">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100 shadow-inner">
                      <Zap className="w-8 h-8 text-slate-200" />
                    </div>
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">ไม่พบข้อมูลโปรโมชั่น</p>
                  </td>
                </tr>
              ) : (
                <AnimatePresence mode="popLayout">
                  {filtered?.map((promo: any) => {
                    const isExpired = new Date(promo.endDate) < new Date();
                    const isMaxed = promo.maxUses && promo.usedCount >= promo.maxUses;
                    const usagePercent = promo.maxUses ? Math.round((promo.usedCount / promo.maxUses) * 100) : null;

                    return (
                      <motion.tr
                        layout
                        key={promo.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="group hover:bg-slate-50/50 transition-colors"
                      >
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center border border-amber-100 group-hover:scale-110 transition-transform">
                              <Zap className="w-5 h-5 text-amber-500" />
                            </div>
                            <span className="font-mono font-black text-slate-900 text-base uppercase tracking-wider">
                              {promo.code}
                            </span>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-sm font-bold text-slate-900">
                          <div className="flex flex-col">
                            <span className="text-lg font-black text-teal-600">
                              {promo.discountType === "PERCENTAGE" 
                                ? `${promo.discountValue}%` 
                                : `฿${Number(promo.discountValue).toLocaleString()}`}
                            </span>
                            {promo.maxDiscount && (
                              <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest">
                                สูงสุด ฿{Number(promo.maxDiscount).toLocaleString()}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-8 py-6 text-sm font-bold text-slate-500">
                          ฿{Number(promo.minSpend).toLocaleString()}
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex flex-col gap-2">
                            <div className="flex justify-between items-end mb-1">
                              <span className="text-xs font-black text-slate-900 uppercase">
                                {promo.usedCount} <span className="text-slate-400 font-bold">/ {promo.maxUses ?? "∞"}</span>
                              </span>
                              {usagePercent !== null && (
                                <span className={`text-[10px] font-black ${usagePercent >= 90 ? "text-rose-500" : "text-teal-500"}`}>
                                  {usagePercent}%
                                </span>
                              )}
                            </div>
                            {usagePercent !== null && (
                              <div className="w-32 h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-50 shadow-inner">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${Math.min(usagePercent, 100)}%` }}
                                  className={`h-full rounded-full transition-all ${usagePercent >= 90 ? "bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]" : "bg-teal-500 shadow-[0_0_10px_rgba(20,184,166,0.5)]"}`}
                                />
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                              <Calendar className="w-3.5 h-3.5" />
                              {new Date(promo.startDate).toLocaleDateString("th-TH")}
                            </div>
                            <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                              <ArrowUpRight className="w-3.5 h-3.5" />
                              {new Date(promo.endDate).toLocaleDateString("th-TH")}
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          {isExpired ? (
                            <span className="px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-slate-100 text-slate-500 border border-slate-200">
                              หมดอายุ
                            </span>
                          ) : isMaxed ? (
                            <span className="px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-rose-50 text-rose-600 border border-rose-100">
                              ใช้ครบแล้ว
                            </span>
                          ) : promo.isActive ? (
                            <span className="px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-teal-50 text-teal-600 border border-teal-100 ring-2 ring-teal-500/20">
                              ใช้งานอยู่
                            </span>
                          ) : (
                            <span className="px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-amber-50 text-amber-600 border border-amber-100">
                              หยุดชั่วคราว
                            </span>
                          )}
                        </td>
                        <td className="px-8 py-6 text-right">
                          <div className="flex items-center gap-2 justify-end transition-opacity">
                            <button
                              onClick={() => handleToggleAction(promo)}
                              className={`w-10 h-10 flex items-center justify-center rounded-full transition-all ${promo.isActive ? "bg-teal-50 text-teal-600 hover:bg-teal-100" : "bg-slate-100 text-slate-400 hover:bg-slate-200"}`}
                              title={promo.isActive ? "หยุดชั่วคราว" : "เปิดใช้งาน"}
                            >
                              {promo.isActive ? <ToggleRight strokeWidth={2} size={20} /> : <ToggleLeft strokeWidth={2} size={20} />}
                            </button>
                            <button
                              onClick={() => handleDeleteAction(promo)}
                              className="w-10 h-10 flex items-center justify-center rounded-full bg-rose-50 text-rose-400 hover:text-rose-600 hover:bg-rose-100 transition-all"
                              title="ลบออกจากระบบ"
                            >
                              <Trash2 size={18} strokeWidth={2} />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-slate-50">
          {isLoading ? (
            <div className="px-8 py-20 text-center">
              <Loader2 className="w-10 h-10 animate-spin mx-auto mb-4 text-teal-500 opacity-20" />
            </div>
          ) : filtered?.length === 0 ? (
            <div className="px-8 py-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">
              ไม่พบข้อมูลโปรโมชั่น
            </div>
          ) : (
            <div className="flex flex-col">
              {filtered?.map((promo: any) => {
                const isExpired = new Date(promo.endDate) < new Date();
                const isMaxed = promo.maxUses && promo.usedCount >= promo.maxUses;
                const usagePercent = promo.maxUses ? Math.round((promo.usedCount / promo.maxUses) * 100) : null;

                return (
                  <div key={promo.id} className="p-4 space-y-3.5 hover:bg-slate-50/50 transition-colors">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center border border-amber-100">
                          <Zap className="w-4 h-4 text-amber-500" />
                        </div>
                        <span className="font-mono font-black text-slate-900 text-[15px] uppercase tracking-wider">
                          {promo.code}
                        </span>
                      </div>
                      {isExpired ? (
                        <span className="px-2 py-0.5 rounded-md text-[7.5px] font-black uppercase tracking-widest bg-slate-100 text-slate-500 border border-slate-200">
                          EXPIRED
                        </span>
                      ) : promo.isActive ? (
                        <span className="px-2 py-0.5 rounded-md text-[7.5px] font-black uppercase tracking-widest bg-teal-50 text-teal-600 border border-teal-100 ring-1 ring-teal-500/10">
                          ACTIVE
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md text-[7.5px] font-black uppercase tracking-widest bg-amber-50 text-amber-600 border border-amber-100">
                          PAUSED
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-slate-50/50 rounded-lg p-2.5 border border-slate-100">
                        <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">DISCOUNT</p>
                        <p className="text-[13px] font-black text-teal-600">
                          {promo.discountType === "PERCENTAGE" 
                            ? `${promo.discountValue}%` 
                            : `฿${Number(promo.discountValue).toLocaleString()}`}
                        </p>
                      </div>
                      <div className="bg-slate-50/50 rounded-lg p-2.5 border border-slate-100">
                        <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">MIN SPEND</p>
                        <p className="text-[13px] font-black text-slate-600">฿{Number(promo.minSpend).toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[8px] font-bold uppercase tracking-widest">
                        <span className="text-slate-400">USAGE: {promo.usedCount} <span className="text-slate-300">/ {promo.maxUses ?? "∞"}</span></span>
                        {usagePercent !== null && (
                          <span className={usagePercent >= 90 ? "text-rose-500" : "text-teal-500"}>{usagePercent}%</span>
                        )}
                      </div>
                      {usagePercent !== null && (usagePercent > 0 || usagePercent !== null) && (
                        <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${Math.min(usagePercent, 100)}%` }}
                            className={`h-full rounded-full transition-all duration-700 ${usagePercent >= 90 ? "bg-rose-500" : "bg-teal-500"}`}
                          />
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-50">
                      <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-400">
                        <Calendar size={10} />
                        {new Date(promo.startDate).toLocaleDateString("th-TH")} - {new Date(promo.endDate).toLocaleDateString("th-TH")}
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleToggleAction(promo)}
                          className={`p-1.5 rounded-lg border transition-all ${promo.isActive ? "text-teal-600 bg-white border-teal-100 hover:bg-teal-50" : "text-slate-400 bg-slate-50 border-slate-200"}`}
                        >
                          {promo.isActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                        </button>
                        <button
                          onClick={() => handleDeleteAction(promo)}
                          className="p-1.5 rounded-lg text-rose-500 bg-white border border-rose-100 hover:bg-rose-50 transition-all"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>

      <ConfirmationModal
        isOpen={safetyModal.isOpen}
        onClose={() => setSafetyModal({ isOpen: false, id: null, type: "toggle" })}
        onConfirm={() => {
          if (!safetyModal.id) return;
          if (safetyModal.type === "toggle") {
            toggleMutation.mutate(safetyModal.id);
          } else {
            deleteMutation.mutate(safetyModal.id);
          }
        }}
        title={safetyModal.type === "toggle" ? "เปลี่ยนสถานะคูปอง?" : "ลบโปรโมชั่นถาวร?"}
        description={safetyModal.type === "toggle" 
          ? "คุณแน่ใจหรือไม่ว่าต้องการเปลี่ยนสถานะการใช้งานของโค้ดส่วนลดนี้? การกระทำนี้จะมีผลทันทีเมื่อลูกค้าทำรายการ" 
          : "คำเตือน: การลบโปรโมชั่นจะไม่สามารถกู้คืนได้ และลูกค้าจะไม่สามารถใช้โค้ดนี้ได้อีกต่อไป"}
        confirmText={safetyModal.type === "toggle" ? "ยืนยันการตั้งค่า" : "ยืนยันการลบข้อมูล"}
        type={safetyModal.type === "delete" ? "danger" : "warning"}
        requireCode={safetyModal.type === "delete"}
        verificationCode={safetyModal.code}
        isLoading={toggleMutation.isPending || deleteMutation.isPending}
      />
    </motion.div>
  );
}
