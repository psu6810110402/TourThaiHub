/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/admin.api";
import {
  Loader2,
  Search,
  CheckCircle,
  XCircle,
  FileImage,
  ExternalLink,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { AxiosError } from "axios";

export default function AdminBookingsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("");
  const [tourFilter, setTourFilter] = useState("");

  // Fetch available tours for the dropdown
  const { data: toursData } = useQuery({
    queryKey: ["admin", "tours", "list"],
    queryFn: () => adminApi.getTours({}),
    refetchOnWindowFocus: false,
  });


  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: [
      "admin",
      "bookings",
      { page, search, statusFilter, paymentStatusFilter, tourFilter },
    ],
    queryFn: () =>
      adminApi.getBookings({
        page,
        limit: 10,
        search,
        status: statusFilter || undefined,
        paymentStatus: paymentStatusFilter || undefined,
        tourId: tourFilter || undefined,
      }),
    refetchInterval: 30_000,
  });

  const approveMutation = useMutation({
    mutationFn: ({ id, version }: { id: string; version: number }) =>
      adminApi.approveBooking(id, version),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "kpis"] });
      setSelectedBooking(null);
      alert("อนุมัติการจองเรียบร้อยแล้ว");
    },
    onError: (error: AxiosError<any>) => {
      alert(error.response?.data?.message || "การอนุมัติล้มเหลว");
      if (error.response?.status === 409) {
        queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] });
      }
      setSelectedBooking(null);
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({
      id,
      version,
      reason,
    }: {
      id: string;
      version: number;
      reason: string;
    }) => adminApi.rejectBooking(id, { version, reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "kpis"] });
      setSelectedBooking(null);
      setRejectReason("");
      alert("ปฏิเสธการจองเรียบร้อยแล้ว");
    },

    onError: (error: AxiosError<any>) => {
      alert(error.response?.data?.message || "การปฏิเสธล้มเหลว");
      if (error.response?.status === 409) {
        queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] });
      }
      setSelectedBooking(null);
    },
  });

  const handleApprove = () => {
    if (!selectedBooking) return;
    if (confirm("ยืนยันการอนุมัติหลักฐานการโอนเงินนี้?")) {
      approveMutation.mutate({
        id: selectedBooking.id,
        version: selectedBooking.version,
      });
    }
  };

  const handleReject = () => {
    if (!selectedBooking) return;
    if (!rejectReason) return alert("กรุณาระบุเหตุผลในการปฏิเสธ");
    if (
      confirm("ยืนยันการปฏิเสธการจองนี้? ที่นั่งที่จองไว้จะถูกคืนกลับเข้าระบบ")
    ) {
      rejectMutation.mutate({
        id: selectedBooking.id,
        version: selectedBooking.version,
        reason: rejectReason,
      });
    }
  };

  const statusColors: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-800",
    CONFIRMED: "bg-green-100 text-green-800",
    CANCELLED: "bg-red-100 text-red-800",
    COMPLETED: "bg-blue-100 text-blue-800",
  };

  const statusLabels: Record<string, string> = {
    PENDING: "รอการดำเนินการ",
    CONFIRMED: "ยืนยันแล้ว",
    CANCELLED: "ยกเลิกแล้ว",
    COMPLETED: "เสร็จสิ้น",
  };

  const paymentColors: Record<string, string> = {
    UNPAID: "bg-gray-100 text-gray-800",
    PENDING_VERIFICATION: "bg-orange-100 text-orange-800",
    PAID: "bg-teal-100 text-teal-800",
    REFUNDED: "bg-purple-100 text-purple-800",
  };

  const paymentLabels: Record<string, string> = {
    UNPAID: "ยังไม่ชำระเงิน",
    PENDING_VERIFICATION: "รอตรวจสอบสลิป",
    PAID: "ชำระเงินแล้ว",
    REFUNDED: "คืนเงินแล้ว",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            การจองทัวร์
          </h1>
          <p className="text-slate-500 mt-1">
            จัดการการจองทัวร์ การชำระเงิน และการตรวจสอบสลิป
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-wrap gap-4 items-center">
        <div className="relative max-w-xs flex-1 min-w-[200px]">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="ค้นหาจาก รหัส, อีเมล, ชื่อผู้ติดต่อ..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="border border-slate-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-slate-50 w-full sm:w-auto"
          value={tourFilter}
          onChange={(e) => setTourFilter(e.target.value)}
        >
          <option value="">ทัวร์ทั้งหมด</option>
          {toursData?.data?.map((tour: { id: string; name: string }) => (
            <option key={tour.id} value={tour.id}>
              {tour.name}
            </option>
          ))}
        </select>

        <select
          className="border border-slate-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-slate-50 w-full sm:w-auto"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">สถานะการจองทั้งหมด</option>
          <option value="PENDING">รอการดำเนินการ</option>
          <option value="CONFIRMED">ยืนยันแล้ว</option>
          <option value="CANCELLED">ยกเลิกแล้ว</option>
        </select>

        <select
          className="border border-slate-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-slate-50"
          value={paymentStatusFilter}
          onChange={(e) => setPaymentStatusFilter(e.target.value)}
        >
          <option value="">สถานะการชำระเงินทั้งหมด</option>
          <option value="PENDING_VERIFICATION">รอตรวจสอบสลิป</option>
          <option value="UNPAID">ยังไม่ชำระเงิน</option>
          <option value="PAID">ชำระเงินแล้ว</option>
        </select>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">รหัสการจอง</th>
                <th className="px-6 py-4">ลูกค้า</th>
                <th className="px-6 py-4">ทัวร์และวันที่</th>
                <th className="px-6 py-4">ราคารวม</th>
                <th className="px-6 py-4">สถานะการจอง</th>
                <th className="px-6 py-4">การชำระเงิน</th>
                <th className="px-6 py-4 text-right">ดำเนินการ</th>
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
                    กำลังโหลดข้อมูลการจอง...
                  </td>
                </tr>
              ) : data?.data?.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center text-slate-500"
                  >
                    ไม่พบข้อมูลการจอง ลองปรับเปลี่ยนตัวกรองค้นหา
                  </td>
                </tr>
              ) : (

                data?.data?.map((booking: any) => (
                  <tr
                    key={booking.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {booking.bookingCode}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-medium text-slate-900">
                          {booking.contactName}
                        </span>
                        <span className="text-xs text-slate-500">
                          {booking.user.email}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-medium text-slate-900 max-w-[200px] truncate">
                          {booking.schedule.tour.name}
                        </span>
                        <span className="text-xs text-slate-500">
                          {new Date(
                            booking.schedule.startDate,
                          ).toLocaleDateString("th-TH")}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium">
                      ฿{booking.totalPrice.toLocaleString()}{" "}
                      <span className="text-slate-400 font-normal text-xs">
                        ({booking.totalPeople} ท่าน)
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusColors[booking.status]}`}
                      >
                        {statusLabels[booking.status]}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${paymentColors[booking.paymentStatus]}`}
                      >
                        {paymentLabels[booking.paymentStatus]}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setSelectedBooking(booking)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition-colors text-xs"
                      >
                        จัดการ
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex items-center justify-between">
          <span className="text-sm text-slate-500">
            หน้า {data?.meta?.page || 1} จาก {data?.meta?.totalPages || 1}
          </span>
          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="px-3 py-1 bg-white border border-slate-200 hover:bg-slate-50 rounded text-sm disabled:opacity-50"
            >
              ก่อนหน้า
            </button>
            <button
              disabled={page >= (data?.meta?.totalPages || 1)}
              onClick={() => setPage(page + 1)}
              className="px-3 py-1 bg-white border border-slate-200 hover:bg-slate-50 rounded text-sm disabled:opacity-50"
            >
              ถัดไป
            </button>
          </div>
        </div>
      </div>

      {/* Verification Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <FileImage className="w-5 h-5 text-teal-600" />
                ตรวจสอบการชำระเงิน: {selectedBooking.bookingCode}
              </h3>
              <button
                onClick={() => setSelectedBooking(null)}
                className="text-slate-400 hover:text-red-500 transition-colors"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 bg-slate-50/50">
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-xs text-slate-500">ยอดชำระทั้งหมด</p>
                  <p className="font-bold text-lg text-slate-900">
                    ฿{selectedBooking.totalPrice.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">สถานะ</p>
                  <p className="font-semibold text-orange-600">
                    {paymentLabels[selectedBooking.paymentStatus]}
                  </p>
                </div>
              </div>

              <div className="bg-slate-100 rounded-xl p-4 flex flex-col items-center justify-center min-h-[300px] border border-slate-200">
                {selectedBooking.paymentSlipUrl ? (
                  <div className="relative group w-full flex justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedBooking.paymentSlipUrl}
                      alt="Payment Slip"
                      className="max-w-full max-h-[400px] rounded object-contain shadow-sm"
                    />
                    <a
                      href={selectedBooking.paymentSlipUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="absolute bottom-4 right-4 bg-slate-900/80 hover:bg-teal-600 text-white p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-all flex items-center gap-2 text-sm font-medium"
                    >
                      <ExternalLink className="w-4 h-4" /> ดูรูปเต็ม
                    </a>
                  </div>
                ) : (
                  <div className="text-center text-slate-400">
                    <FileImage className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>ไม่มีการอัปโหลดสลิป</p>
                  </div>
                )}
              </div>

              {selectedBooking.paymentStatus === "PENDING_VERIFICATION" && (
                <div className="mt-6 border-t border-slate-200 pt-6">
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    เหตุผลการปฏิเสธ (ไม่ต้องระบุหากอนุมัติ, จำเป็นหากปฏิเสธ)
                  </label>
                  <textarea
                    rows={2}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none text-sm"
                    placeholder="เช่น ยอดเงินไม่ถูกต้อง, สลิปไม่ชัดเจน..."
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                  />
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-100 bg-white flex justify-end gap-3 rounded-b-2xl">
              {selectedBooking.paymentStatus === "PENDING_VERIFICATION" && (
                <>
                  <button
                    onClick={handleReject}
                    disabled={rejectMutation.isPending}
                    className="px-5 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 font-medium rounded-xl transition-colors disabled:opacity-50"
                  >
                    ปฏิเสธสลิป (คืนเงิน/ยกเลิก)
                  </button>
                  <button
                    onClick={handleApprove}
                    disabled={approveMutation.isPending}
                    className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-xl transition-colors shadow shadow-teal-500/20 disabled:opacity-50 flex items-center gap-2"
                  >
                    <CheckCircle className="w-5 h-5" />
                    อนุมัติการจอง
                  </button>
                </>
              )}
              {selectedBooking.paymentStatus !== "PENDING_VERIFICATION" && (
                <button
                  onClick={() => setSelectedBooking(null)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl transition-colors"
                >
                  ปิดหน้าต่าง
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
