"use client";

import { useState, useEffect } from "react";
import { usersApi } from "@/lib/api";
import { toast } from "sonner";
import { ShieldAlert, ShieldCheck, UserCog, Mail, Calendar, LogIn, ChevronDown } from "lucide-react";
import { format } from "date-fns";
import { th } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: "ADMIN" | "CUSTOMER";
  createdAt: string;
  provider: string; // Add this if you want to show it, else optional
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [actionType, setActionType] = useState<"PROMOTE" | "DEMOTE" | null>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await usersApi.getAll();
      setUsers(res.data);
    } catch (error) {
      console.error(error);
      toast.error("ดึงข้อมูลผู้ใช้ล้มเหลว");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openConfirmModal = (user: User, action: "PROMOTE" | "DEMOTE") => {
    setSelectedUser(user);
    setActionType(action);
    setIsModalOpen(true);
  };

  const handleRoleChange = async () => {
    if (!selectedUser || !actionType) return;
    const newRole = actionType === "PROMOTE" ? "ADMIN" : "CUSTOMER";

    try {
      await usersApi.updateRole(selectedUser.id, newRole);
      toast.success(
        actionType === "PROMOTE"
          ? `ตั้งค่าให้ ${selectedUser.firstName} เป็นแอดมินสำเร็จ`
          : `ลดสิทธิ์ ${selectedUser.firstName} เป็นผู้ใช้ทั่วไปสำเร็จ`
      );
      // Update local state to avoid refetching
      setUsers((prev) =>
        prev.map((u) => (u.id === selectedUser.id ? { ...u, role: newRole } : u))
      );
    } catch (error) {
      console.error("Update role error:", error);
      const err = error as any;
      toast.error(err.response?.data?.message || "ไม่สามารถเปลี่ยนสิทธิ์ได้");
    } finally {
      setIsModalOpen(false);
      setSelectedUser(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <UserCog className="w-8 h-8 text-teal-600" />
            จัดการผู้ใช้งาน
          </h1>
          <p className="text-slate-500 mt-2">
            ดูรายชื่อผู้ใช้ทั้งหมดในระบบ และจัดการสิทธิ์การเข้าถึง (Admin/Customer)
          </p>
        </div>
        <div className="bg-white px-4 py-3 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
          <div className="text-center">
            <span className="block text-xl font-bold text-slate-900">{users.length}</span>
            <span className="text-xs text-slate-500 uppercase font-semibold">ผู้ใช้ทั้งหมด</span>
          </div>
          <div className="w-px h-8 bg-slate-200" />
          <div className="text-center">
            <span className="block text-xl font-bold text-teal-600">
              {users.filter(u => u.role === 'ADMIN').length}
            </span>
            <span className="text-xs text-slate-500 uppercase font-semibold">แอดมิน</span>
          </div>
        </div>
      </div>

      <div className="bg-white border text-sm border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">
            <div className="animate-spin w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full mx-auto mb-4" />
            กำลังโหลดข้อมูลผู้ใช้...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="px-6 py-4">ผู้ใช้งาน</th>
                  <th className="px-6 py-4">วันที่สมัคร</th>
                  <th className="px-6 py-4">บทบาท (Role)</th>
                  <th className="px-6 py-4 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-900">
                          {user.firstName} {user.lastName}
                        </span>
                        <span className="text-slate-500 text-xs flex items-center gap-1 mt-1">
                          <Mail className="w-3 h-3" /> {user.email}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      <div className="flex items-center gap-1.5 text-xs">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        {format(new Date(user.createdAt), "dd MMM yyyy", { locale: th })}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide ${user.role === "ADMIN"
                          ? "bg-amber-100 text-amber-700 border border-amber-200"
                          : "bg-slate-100 text-slate-600 border border-slate-200"
                          }`}
                      >
                        {user.role === 'ADMIN' && <ShieldCheck className="w-3.5 h-3.5" />}
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {user.role === "CUSTOMER" ? (
                        <button
                          onClick={() => openConfirmModal(user, "PROMOTE")}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 text-slate-600 rounded-lg text-xs font-semibold transition-all shadow-sm"
                        >
                          <ShieldAlert className="w-4 h-4 text-teal-500" />
                          ตั้งเป็น Admin
                        </button>
                      ) : (
                        <button
                          onClick={() => openConfirmModal(user, "DEMOTE")}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 hover:border-red-300 hover:bg-red-50 hover:text-red-700 text-slate-600 rounded-lg text-xs font-semibold transition-all shadow-sm"
                        >
                          ลดสิทธิ์เป็น Customer
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                      ไม่พบข้อมูลผู้ใช้งาน
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {isModalOpen && selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white rounded-2xl p-6 shadow-2xl z-10 w-full max-w-sm border border-slate-100"
            >
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 ${actionType === "PROMOTE" ? "bg-teal-100 text-teal-600" : "bg-red-100 text-red-600"
                  }`}
              >
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-center text-slate-900 mb-2">
                ยืนยันการ{actionType === "PROMOTE" ? "เลื่อนสิทธิ์" : "ลดสิทธิ์"}
              </h3>
              <p className="text-slate-500 text-center text-sm mb-6">
                คุณแน่ใจหรือไม่ที่จะ{actionType === "PROMOTE" ? "ตั้งค่าให้" : "ลดสิทธิ์"} <br />
                <span className="font-bold text-slate-800">
                  {selectedUser.firstName} {selectedUser.lastName}
                </span>{" "}
                <br />
                เป็น <span className="font-bold">{actionType === "PROMOTE" ? "ADMIN" : "CUSTOMER"}</span>
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2.5 bg-slate-100 font-semibold text-slate-700 hover:bg-slate-200 rounded-xl transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={handleRoleChange}
                  className={`flex-1 px-4 py-2.5 font-bold text-white rounded-xl shadow-lg transition-transform active:scale-95 ${actionType === "PROMOTE"
                    ? "bg-teal-600 hover:bg-teal-700 shadow-teal-500/30"
                    : "bg-red-600 hover:bg-red-700 shadow-red-500/30"
                    }`}
                >
                  ยืนยัน
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
