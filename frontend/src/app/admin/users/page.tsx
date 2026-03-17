/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/admin.api";
import {
  Loader2,
  Search,
  User,
  Mail,
  Phone,
  Calendar,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Ban,
  Unlock,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  UserPlus,
} from "lucide-react";
import toast from "react-hot-toast";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { motion, AnimatePresence } from "framer-motion";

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

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;

  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmText: string;
    type: "success" | "danger" | "warning" | "info";
    requireCode?: boolean;
    verificationCode?: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: "",
    description: "",
    confirmText: "",
    type: "info",
    onConfirm: () => {},
  });

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "users", search, page],
    queryFn: () => adminApi.getUsers({ search, page, limit }),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: (id: string) => adminApi.toggleUserStatus(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      toast.success("อัปเดตสถานะผู้ใช้งานสำเร็จ ✅");
      setConfirmModal((prev) => ({ ...prev, isOpen: false }));
    },
    onError: () => toast.error("ไม่สามารถเปลี่ยนแปลงสถานะได้"),
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) =>
      adminApi.updateUserRole(id, role),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      toast.success(`เปลี่ยนตำแหน่งเป็น ${data.data.role} เรียบร้อยแล้ว ✨`);
      setConfirmModal((prev) => ({ ...prev, isOpen: false }));
    },
    onError: () => toast.error("ไม่สามารถอัปเดตสิทธิ์ได้"),
  });

  const handleToggleStatus = (user: any) => {
    const isBanning = user.isActive;
    const code = isBanning ? Math.random().toString(36).substring(2, 8).toUpperCase() : undefined;

    setConfirmModal({
      isOpen: true,
      title: isBanning ? "ระงับการใช้งาน?" : "คืนสิทธิ์การใช้งาน?",
      description: isBanning 
        ? `คุณกำลังจะระงับการใช้งานของคุณ ${user.firstName} ${user.lastName} ผู้ใช้จะไม่สามารถเข้าสู่ระบบได้จนกว่าจะมีการปลดล็อก`
        : `ยืนยันการคืนสิทธิ์ให้คุณ ${user.firstName} ${user.lastName} ให้สามารถกลับมาใช้งานระบบได้ตามปกติ`,
      confirmText: isBanning ? "ยืนยันการระงับ" : "ยืนยันการปลดล็อก",
      type: isBanning ? "danger" : "success",
      requireCode: isBanning,
      verificationCode: code,
      onConfirm: () => toggleStatusMutation.mutate(user.id),
    });
  };

  const handleRoleChange = (userId: string, currentRole: string, email: string) => {
    const newRole = currentRole === "USER" ? "ADMIN" : "USER";
    const code = newRole === "ADMIN" ? Math.random().toString(36).substring(2, 6).toUpperCase() : undefined;

    setConfirmModal({
      isOpen: true,
      title: newRole === "ADMIN" ? "แต่งตั้งผู้ดูแลระบบ?" : "ลดระดับสิทธิ์?",
      description: newRole === "ADMIN"
        ? `คุณกำลังจะให้สิทธิ์แอดมินแก่ผู้ใช้ (${email}) โปรดระมัดระวังเนื่องจากผู้ใช้นี้จะสามารถจัดการข้อมูลสำคัญในระบบได้ทั้งหมด`
        : `ยืนยันการลดระดับสิทธิ์ของผู้ใช้ (${email}) กลับเป็นผู้ใช้งานทั่วไป`,
      confirmText: newRole === "ADMIN" ? "ยืนยันการแต่งตั้ง" : "ยืนยันการลดระดับ",
      type: newRole === "ADMIN" ? "warning" : "info",
      requireCode: newRole === "ADMIN",
      verificationCode: code,
      onConfirm: () => updateRoleMutation.mutate({ id: userId, role: newRole }),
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
            จัดการผู้ใช้งาน
          </h1>
          <p className="text-slate-500 mt-1 md:mt-2 font-medium flex items-center gap-2 text-xs md:text-sm">
            <UserPlus className="w-3.5 h-3.5 md:w-4 md:h-4 text-teal-500" />
            ตรวจสอบรายชื่อสมาชิกและบริหารจัดการสิทธิ์
          </p>
        </div>
      </motion.div>

      {/* Premium Search Filter Container */}
      <motion.div variants={itemVariants} className="bg-white p-4 md:p-6 rounded-3xl md:rounded-[2rem] shadow-[0_2px_40px_rgba(0,0,0,0.02)] border border-slate-100 flex flex-col md:flex-row gap-4 items-center z-20 relative">
        <div className="relative flex-1 w-full group">
          <Search className="w-4 h-4 md:w-5 md:h-5 absolute left-4 md:left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-500 transition-colors" />
          <input
            type="text"
            placeholder="ค้นหาตามชื่อ, นามสกุล หรืออีเมล..."
            className="w-full pl-11 md:pl-14 pr-4 py-2.5 md:py-3.5 rounded-xl md:rounded-2xl bg-slate-50/50 border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.01)] focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-500/5 focus:border-teal-500/30 text-sm font-bold text-slate-700 transition-all placeholder:font-medium placeholder:text-slate-400"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </motion.div>

      {/* Modern Table & Card Layout */}
      <motion.div variants={itemVariants} className="bg-white rounded-3xl md:rounded-[2.5rem] shadow-[0_4px_40px_rgba(0,0,0,0.03)] border border-slate-100 overflow-hidden">
        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">ข้อมูลผู้ใช้งาน</th>
                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">เบอร์โทรศัพท์</th>
                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">ตำแหน่ง / สิทธิ์</th>
                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">วันที่ร่วมกิจกรรม</th>
                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">สถานะบัญชี</th>
                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest text-right">ดำเนินการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-8 py-20 text-center">
                    <Loader2 className="w-10 h-10 animate-spin mx-auto mb-4 text-teal-500 opacity-20" />
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">กำลังปลุกข้อมูลผู้ใช้...</p>
                  </td>
                </tr>
              ) : data?.data.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-8 py-20 text-center">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100 shadow-inner">
                      <User className="w-8 h-8 text-slate-200" />
                    </div>
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">ไม่พบข้อมูลผู้ใช้งาน</p>
                  </td>
                </tr>
              ) : (
                <AnimatePresence mode="popLayout">
                  {data?.data.map((user: any) => (
                    <motion.tr
                      layout
                      key={user.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="group hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-50 to-teal-100/50 border border-teal-100 flex items-center justify-center font-black text-lg text-teal-600 group-hover:scale-110 transition-transform shadow-sm">
                            {user.firstName.charAt(0)}
                          </div>
                          <div>
                            <p className="font-black text-slate-900 text-base leading-tight">
                              {user.firstName} {user.lastName}
                            </p>
                            <p className="text-slate-400 text-sm flex items-center gap-1.5 mt-0.5">
                              <Mail className="w-3.5 h-3.5" />
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-sm font-bold text-slate-500">
                        {user.phoneNumber ? (
                          <div className="flex items-center gap-2">
                            <Phone className="w-3.5 h-3.5" />
                            {user.phoneNumber}
                          </div>
                        ) : (
                          <span className="text-slate-300 italic">ไม่ได้ระบุ</span>
                        )}
                      </td>
                      <td className="px-8 py-6">
                        <button
                          onClick={() => handleRoleChange(user.id, user.role, user.email)}
                          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ring-1 ${user.role === "ADMIN" ? "bg-indigo-50 text-indigo-600 ring-indigo-100" : "bg-slate-50 text-slate-400 ring-slate-100 hover:bg-white hover:text-slate-600"}`}
                        >
                          {user.role === "ADMIN" ? (
                            <>
                              <ShieldCheck className="w-3.5 h-3.5" />
                              Administrator
                            </>
                          ) : (
                            <>
                              <Shield className="w-3.5 h-3.5" />
                              Regular User
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-400">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(user.createdAt).toLocaleDateString("th-TH")}
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ring-1 ${user.isActive ? "bg-emerald-50 text-emerald-600 ring-emerald-100" : "bg-rose-50 text-rose-600 ring-rose-100"}`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${user.isActive ? "bg-emerald-500" : "bg-rose-500 animate-pulse"}`} />
                          {user.isActive ? "ACTIVE" : "BANNED"}
                        </div>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <div className="flex items-center gap-2 justify-end transition-opacity">
                          <button
                            onClick={() => handleToggleStatus(user)}
                            className={`w-10 h-10 flex items-center justify-center rounded-full transition-all ${user.isActive ? "bg-slate-50/50 text-slate-400 hover:text-rose-500 hover:bg-rose-50" : "bg-slate-50/50 text-slate-400 hover:text-emerald-500 hover:bg-emerald-50"}`}
                            title={user.isActive ? "ระงับการใช้งาน" : "ยกเลิกการระงับ"}
                          >
                            {user.isActive ? <Ban size={18} className="stroke-[2px]" /> : <Unlock size={18} className="stroke-[2px]" />}
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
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
          ) : data?.data.length === 0 ? (
            <div className="px-8 py-20 text-center">
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">ไม่พบข้อมูลผู้ใช้งาน</p>
            </div>
          ) : (
            <div className="flex flex-col">
              {data?.data.map((user: any) => (
                <div key={user.id} className="p-4 space-y-3.5 hover:bg-slate-50/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-50 to-teal-100/50 border border-teal-100 flex items-center justify-center font-black text-sm text-teal-600 shadow-sm">
                      {user.firstName.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-900 text-sm leading-tight">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="text-slate-400 text-[10px] truncate flex items-center gap-1 mt-0.5">
                        <Mail className="w-2.5 h-2.5" />
                        {user.email}
                      </p>
                    </div>
                    <div className={`shrink-0 flex items-center gap-1 px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest ring-1 ${user.isActive ? "bg-emerald-50 text-emerald-600 ring-emerald-100" : "bg-rose-50 text-rose-600 ring-rose-100"}`}>
                      <div className={`w-1 h-1 rounded-full ${user.isActive ? "bg-emerald-500" : "bg-rose-500"}`} />
                      {user.isActive ? "ACTIVE" : "BANNED"}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-slate-50/50 rounded-lg p-2 border border-slate-100">
                      <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">POSITION</p>
                      <button
                        onClick={() => handleRoleChange(user.id, user.role, user.email)}
                        className={`text-[9px] font-black flex items-center gap-1 ${user.role === "ADMIN" ? "text-indigo-600" : "text-slate-500"}`}
                      >
                        {user.role === "ADMIN" ? <ShieldCheck size={10} /> : <Shield size={10} />}
                        {user.role}
                      </button>
                    </div>
                    <div className="bg-slate-50/50 rounded-lg p-2 border border-slate-100">
                      <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">JOINED</p>
                      <p className="text-[9px] font-black text-slate-500 flex items-center gap-1">
                        <Calendar size={10} />
                        {new Date(user.createdAt).toLocaleDateString("th-TH")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400">
                      <Phone className="w-3 h-3" />
                      {user.phoneNumber || "-"}
                    </div>
                    <button
                      onClick={() => handleToggleStatus(user)}
                      className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all border ${user.isActive ? "bg-white text-rose-500 border-rose-100 hover:bg-rose-50" : "bg-emerald-500 text-white border-transparent"}`}
                    >
                      {user.isActive ? "ระงับบัญชี" : "ปลดล็อก"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Premium Pagination */}
        {data?.total && data.total > limit && (
          <div className="px-8 py-6 bg-slate-50/50 border-t border-slate-50 flex items-center justify-between">
            <p className="text-sm font-bold text-slate-400">
              หน้า <span className="text-slate-900">{page}</span> จาก <span className="text-slate-900">{data.totalPages}</span>
            </p>
            <div className="flex items-center gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              >
                ก่อนหน้า
              </button>
              <button
                disabled={page === data.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              >
                ถัดไป
              </button>
            </div>
          </div>
        )}
      </motion.div>

      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={() => {
          confirmModal.onConfirm();
        }}
        title={confirmModal.title}
        description={confirmModal.description}
        confirmText={confirmModal.confirmText}
        type={confirmModal.type}
        requireCode={confirmModal.requireCode}
        verificationCode={confirmModal.verificationCode}
        isLoading={toggleStatusMutation.isPending || updateRoleMutation.isPending}
      />
    </motion.div>
  );
}
