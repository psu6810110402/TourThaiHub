"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/admin.api";
import {
  Loader2,
  Search,
  UserCheck,
  UserX,
  Shield,
  ShieldAlert,
  Mail,
  Phone,
  Calendar,
} from "lucide-react";
import toast from "react-hot-toast";

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "users", { page, search }],
    queryFn: () => adminApi.getUsers({ page, limit: 10, search }),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: (id: string) => adminApi.toggleUserStatus(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      toast.success("อัปเดตสถานะผู้ใช้งานเรียบร้อยแล้ว");
    },
    onError: () => toast.error("ไม่สามารถอัปเดตสถานะได้"),
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) =>
      adminApi.updateUserRole(id, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      toast.success("อัปเดตสิทธิ์การใช้งานเรียบร้อยแล้ว");
    },
    onError: () => toast.error("ไม่สามารถอัปเดตสิทธิ์ได้"),
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleToggleStatus = (user: any) => {
    const action = user.isActive ? "ระงับการใช้งาน" : "เปิดการใช้งาน";
    if (confirm(`คุณต้องการ ${action} ผู้ใช้: ${user.email} ใช่หรือไม่?`)) {
      toggleStatusMutation.mutate(user.id);
    }
  };

  const handleRoleChange = (userId: string, currentRole: string) => {
    const newRole = currentRole === "ADMIN" ? "CUSTOMER" : "ADMIN";
    const roleName = newRole === "ADMIN" ? "ผู้ดูแลระบบ" : "ลูกค้าทั่วไป";
    if (confirm(`คุณต้องการเปลี่ยนสิทธิ์เป็น ${roleName} ใช่หรือไม่?`)) {
      updateRoleMutation.mutate({ id: userId, role: newRole });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            จัดการผู้ใช้งาน
          </h1>
          <p className="text-slate-500 mt-1">
            ตรวจสอบรายชื่อผู้สมัครสมาชิก และจัดการสิทธิ์การเข้าถึงระบบ
          </p>
        </div>
      </div>

      {/* ค้นหา */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div className="relative max-w-md">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="ค้นหาตามชื่อ, นามสกุล หรืออีเมล..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all bg-slate-50 focus:bg-white"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {/* ตาราง */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">ข้อมูลผู้ใช้งาน</th>
                <th className="px-6 py-4">เบอร์โทรศัพท์</th>
                <th className="px-6 py-4">สิทธิ์การใช้งาน</th>
                <th className="px-6 py-4">วันที่สมัคร</th>
                <th className="px-6 py-4">สถานะ</th>
                <th className="px-6 py-4 text-right">ดำเนินการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-teal-500" />
                    กำลังโหลดข้อมูลผู้ใช้งาน...
                  </td>
                </tr>
              ) : data?.data?.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    ไม่พบข้อมูลผู้ใช้งาน
                  </td>
                </tr>
              ) : (
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                data?.data?.map((user: any) => (
                  <tr
                    key={user.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-900">
                          {user.firstName} {user.lastName}
                        </span>
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                          <Mail className="w-3 h-3" /> {user.email}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      <div className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        {user.phone || "—"}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {user.role === "ADMIN" ? (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-100 text-purple-700 flex items-center gap-1 uppercase tracking-wider">
                            <Shield className="w-3 h-3" /> Admin
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 flex items-center gap-1 uppercase tracking-wider">
                            Customer
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {new Date(user.createdAt).toLocaleDateString("th-TH")}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {user.isActive ? (
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                          ปกติ (Active)
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                          ถูกระงับ (Banned)
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center gap-2 justify-end">
                        <button
                          onClick={() => handleRoleChange(user.id, user.role)}
                          className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors"
                          title="เปลี่ยนสิทธิ์การใช้งาน"
                        >
                          <ShieldAlert className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleToggleStatus(user)}
                          className={`p-2 rounded-lg transition-colors ${user.isActive
                              ? "hover:bg-red-50 text-red-500"
                              : "hover:bg-green-50 text-green-600"
                            }`}
                          title={
                            user.isActive ? "ระงับการใช้งาน" : "เปิดการใช้งาน"
                          }
                        >
                          {user.isActive ? (
                            <UserX className="w-5 h-5" />
                          ) : (
                            <UserCheck className="w-5 h-5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* แบ่งหน้า */}
        {data?.meta && data.meta.totalPages > 1 && (
          <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex items-center justify-between">
            <span className="text-sm text-slate-500">
              หน้า {data.meta.page} จาก {data.meta.totalPages}
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="px-4 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-sm disabled:opacity-50 transition-colors"
              >
                ก่อนหน้า
              </button>
              <button
                disabled={page >= data.meta.totalPages}
                onClick={() => setPage(page + 1)}
                className="px-4 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-sm disabled:opacity-50 transition-colors"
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
