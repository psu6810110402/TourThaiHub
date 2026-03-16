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
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">
            จัดการผู้ใช้งาน
          </h1>
          <p className="text-slate-500 mt-2 font-medium flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-teal-500" />
            ตรวจสอบรายชื่อสมาชิกและบริหารจัดการสิทธิ์เข้าถึงระบบ
          </p>
        </div>
      </motion.div>

      {/* Premium Search Bar */}
      <motion.div variants={itemVariants} className="relative group max-w-md">
        <Search className="w-5 h-5 absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-500 transition-colors" />
        <input
          type="text"
          placeholder="ค้นหาตามชื่อ, นามสกุล หรืออีเมล..."
          className="w-full pl-14 pr-6 py-4 rounded-2xl bg-white border border-slate-100 shadow-[0_2px_20px_rgba(0,0,0,0.02)] focus:shadow-xl focus:shadow-teal-500/5 focus:ring-4 focus:ring-teal-500/5 focus:border-teal-500/20 text-sm font-bold transition-all outline-none"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </motion.div>

      {/* Modern Table Layout */}
      <motion.div variants={itemVariants} className="bg-white rounded-[2.5rem] shadow-[0_4px_40px_rgba(0,0,0,0.03)] border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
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
                        <div className="flex items-center gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleToggleStatus(user)}
                            className={`p-3 rounded-xl transition-all ${user.isActive ? "bg-rose-50 text-rose-400 hover:text-rose-600 hover:bg-rose-100" : "bg-emerald-50 text-emerald-400 hover:text-emerald-600 hover:bg-emerald-100"}`}
                            title={user.isActive ? "ระงับการใช้งาน" : "ยกเลิกการระงับ"}
                          >
                            {user.isActive ? <Ban className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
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

        {/* Premium Pagination */}
        {data?.total && data.total > limit && (
          <div className="px-8 py-6 bg-slate-50/50 border-t border-slate-50 flex items-center justify-between">
            <p className="text-sm font-bold text-slate-400">
              แสดง <span className="text-slate-900">{((page - 1) * limit) + 1}</span> ถึง <span className="text-slate-900">{Math.min(page * limit, data.total)}</span> จากทั้งหมด <span className="text-slate-900">{data.total}</span> ท่าน
            </p>
            <div className="flex items-center gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-1">
                {[...Array(data.totalPages)].map((_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => setPage(i + 1)}
                    className={`w-10 h-10 rounded-xl text-sm font-black transition-all ${page === i + 1 ? "bg-slate-900 text-white shadow-lg" : "bg-white border border-slate-100 text-slate-400 hover:bg-slate-50"}`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <button
                disabled={page === data.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              >
                <ChevronRight className="w-5 h-5" />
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
