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
  Trash2,
  AlertCircle,
  X,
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

  // States for Modals
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);
  const [modalType, setModalType] = useState<
    "VERIFY" | "REJECT" | "CANCEL" | "DETAILS" | "HARD_DELETE" | null
  >(null);
  const [reason, setReason] = useState("");
  const [deleteCode, setDeleteCode] = useState("");
  const [deleteInput, setDeleteInput] = useState("");

  // Fetch available tours for the dropdown
  const { data: toursData } = useQuery({
    queryKey: ["admin", "tours", "list"],
    queryFn: () => adminApi.getTours({}),
    refetchOnWindowFocus: false,
  });

  const { data, isLoading } = useQuery({
    queryKey: [
      "admin",
      "bookings",
      {
        page,
        search,
        statusFilter,
        paymentStatusFilter,
        tourFilter,
        todayOnly: true,
      },
    ],
    queryFn: () =>
      adminApi.getBookings({
        page,
        limit: 10,
        search,
        status: statusFilter || undefined,
        paymentStatus: paymentStatusFilter || undefined,
        tourId: tourFilter || undefined,
        todayOnly: true, // As requested, sort by latest today. Can separate into toggle later.
      }),
    refetchInterval: 30_000,
  });

  const approveMutation = useMutation({
    mutationFn: ({ id, version }: { id: string; version: number }) =>
      adminApi.approveBooking(id, version),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "kpis"] });
      closeModals();
      alert("อนุมัติการจองเรียบร้อยแล้ว");
    },
    onError: (error: AxiosError<any>) => {
      alert(error.response?.data?.message || "การอนุมัติล้มเหลว");
      if (error.response?.status === 409) {
        queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] });
      }
      closeModals();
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
      closeModals();
      alert("ปฏิเสธการจองเรียบร้อยแล้ว");
    },
    onError: (error: AxiosError<any>) => {
      alert(error.response?.data?.message || "การปฏิเสธล้มเหลว");
      if (error.response?.status === 409) {
        queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] });
      }
      closeModals();
    },
  });

  const cancelMutation = useMutation({
    mutationFn: ({
      id,
      version,
      reason,
    }: {
      id: string;
      version: number;
      reason: string;
    }) => adminApi.cancelBooking(id, { version, reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "kpis"] });
      closeModals();
      alert("ยกเลิกการจองเรียบร้อยแล้ว");
    },
    onError: (error: any) => {
      alert(error.response?.data?.message || "การยกเลิกล้มเหลว");
      if (error.response?.status === 409) {
        queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] });
      }
      closeModals();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.hardDeleteBooking(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "kpis"] });
      closeModals();
      alert("ลบข้อมูลการจองออกจากระบบอย่างถาวรแล้ว");
    },
    onError: (error: any) => {
      alert(error.response?.data?.message || "การลบล้มเหลว");
    },
  });

  const closeModals = () => {
    setSelectedBooking(null);
    setModalType(null);
    setReason("");
    setDeleteInput("");
  };

  const handleApprove = () => {
    if (!selectedBooking) return;
    if (confirm("ยืนยันการอนุมัติการชำระเงิน?")) {
      approveMutation.mutate({
        id: selectedBooking.id,
        version: selectedBooking.version,
      });
    }
  };

  const handleReject = () => {
    if (!selectedBooking || !reason) return alert("กรุณาระบุเหตุผล");
    rejectMutation.mutate({
      id: selectedBooking.id,
      version: selectedBooking.version,
      reason: reason,
    });
  };

  const handleCancel = () => {
    if (!selectedBooking || !reason) return alert("กรุณาระบุเหตุผล");
    cancelMutation.mutate({
      id: selectedBooking.id,
      version: selectedBooking.version,
      reason: reason,
    });
  };

  const handleHardDelete = () => {
    if (!selectedBooking) return;
    const code = Math.random().toString(36).substring(2, 7).toUpperCase();
    setDeleteCode(code);
    setDeleteInput("");
    setModalType("HARD_DELETE");
  };

  const executeHardDelete = () => {
    if (deleteInput !== deleteCode) {
      alert("รหัสยืนยันไม่ถูกต้อง");
      return;
    }
    deleteMutation.mutate(selectedBooking.id);
  };

  const statusColors: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-800 hover:bg-yellow-200",
    CONFIRMED: "bg-green-100 text-green-800 hover:bg-green-200",
    CANCELLED: "bg-red-100 text-red-800 hover:bg-red-200",
  };

  const statusLabels: Record<string, string> = {
    PENDING: "รอการดำเนินการ",
    CONFIRMED: "ยืนยันแล้ว",
    CANCELLED: "ยกเลิกแล้ว",
  };

  const paymentColors: Record<string, string> = {
    UNPAID: "bg-gray-100 text-gray-800 hover:bg-gray-200",
    PENDING_VERIFICATION: "bg-orange-100 text-orange-800 hover:bg-orange-200",
    PAID: "bg-teal-100 text-teal-800 hover:bg-teal-200",
    REJECTED: "bg-red-100 text-red-800 hover:bg-red-200",
    REFUNDED: "bg-purple-100 text-purple-800 hover:bg-purple-200",
  };

  const paymentLabels: Record<string, string> = {
    UNPAID: "ยังไม่ชำระเงิน",
    PENDING_VERIFICATION: "รอตรวจสอบสลิป",
    PAID: "ตรวจสอบแล้ว",
    REJECTED: "ถูกปฏิเสธ",
    REFUNDED: "คืนเงินแล้ว",
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            การจองทัวร์ทั้งหมด
          </h1>
          <p className="text-slate-500 mt-1 uppercase text-xs font-bold tracking-widest">
            จัดการรายการจอง และตรวจสอบการชำระเงิน
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-wrap gap-4 items-center">
        <div className="relative flex-1 min-w-[250px]">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="ค้นหารหัสจอง, ชื่อลูกค้า, หรือทัวร์..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-100 bg-slate-50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="border border-slate-100 bg-slate-50 rounded-xl px-4 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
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
          className="border border-slate-100 bg-slate-50 rounded-xl px-4 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">สถานะการจอง</option>
          <option value="PENDING">รอการดำเนินการ</option>
          <option value="CONFIRMED">ยืนยันแล้ว</option>
          <option value="CANCELLED">ยกเลิกแล้ว</option>
        </select>

        <select
          className="border border-slate-100 bg-slate-50 rounded-xl px-4 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
          value={paymentStatusFilter}
          onChange={(e) => setPaymentStatusFilter(e.target.value)}
        >
          <option value="">สถานะการเงิน</option>
          <option value="PENDING_VERIFICATION">รอตรวจสอบสลิป</option>
          <option value="PAID">ชำระเงินแล้ว</option>
          <option value="UNPAID">ยังไม่ชำระเงิน</option>
          <option value="REJECTED">ถูกปฏิเสธ</option>
        </select>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto min-h-[500px]">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-slate-50/50 text-slate-500 font-bold uppercase text-[10px] tracking-widest border-b border-slate-100">
              <tr>
                <th className="px-6 py-5 text-center w-32">สถานะ</th>
                <th className="px-6 py-5 border-l border-slate-200/60">
                  ลูกค้า
                </th>
                <th className="px-6 py-5">ข้อมูลทัวร์</th>
                <th className="px-6 py-5 text-center">ราคารวม</th>
                <th className="px-6 py-5">ตรวจสอบ</th>
                <th className="px-6 py-5 text-right border-l border-slate-200/60">
                  การจัดการ
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-teal-500 opacity-20" />
                  </td>
                </tr>
              ) : data?.data?.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-20 text-center text-slate-400 font-medium"
                  >
                    ไม่พบข้อมูลการจอง
                  </td>
                </tr>
              ) : (
                data?.data?.map((booking: any) => (
                  <tr
                    key={booking.id}
                    className="group hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-6 py-5 text-center">
                      <button
                        onClick={() => {
                          setSelectedBooking(booking);
                          setModalType("DETAILS");
                        }}
                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all active:scale-95 shadow-sm hover:shadow-md border border-white/20 ${statusColors[booking.status]}`}
                      >
                        {statusLabels[booking.status]}
                      </button>
                    </td>
                    <td className="px-6 py-5 border-l border-slate-100/50">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-900 leading-tight">
                          {booking.user?.firstName && booking.user?.lastName
                            ? `${booking.user.firstName} ${booking.user.lastName}`
                            : booking.contactName || "ไม่ระบุชื่อ"}
                        </span>
                        <span className="text-xs text-slate-400 mt-0.5">
                          {booking.user.email}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-teal-600 mb-1 tracking-wider uppercase">
                          {booking.bookingCode}
                        </span>
                        <span className="font-bold text-slate-800 text-sm truncate max-w-[200px]">
                          {booking.schedule.tour.name}
                        </span>
                        <span className="text-xs text-slate-400 mt-0.5">
                          🗓️{" "}
                          {new Date(
                            booking.schedule.startDate,
                          ).toLocaleDateString("th-TH", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800 text-lg tracking-tight">
                          ฿{booking.totalPrice.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">
                          {booking.totalPeople} ท่าน
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <button
                        onClick={() => {
                          setSelectedBooking(booking);
                          setModalType("VERIFY");
                        }}
                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all active:scale-95 shadow-sm hover:shadow-md border border-white/10 ${paymentColors[booking.paymentStatus]}`}
                      >
                        {paymentLabels[booking.paymentStatus]}
                      </button>
                    </td>
                    <td className="px-6 py-5 text-right border-l border-slate-100/50">
                      <div className="flex justify-end gap-1">
                        {/* 1. Approve Button */}
                        <button
                          disabled={
                            booking.paymentStatus !== "PENDING_VERIFICATION" &&
                            booking.paymentStatus !== "UNPAID"
                          }
                          onClick={() => {
                            setSelectedBooking(booking);
                            setModalType("VERIFY");
                          }}
                          className="w-10 h-10 flex items-center justify-center rounded-xl bg-teal-50 text-teal-600 hover:bg-teal-500 hover:text-white transition-all disabled:opacity-30 disabled:grayscale disabled:pointer-events-none"
                          title="ตรวจสอบและอนุมัติ"
                        >
                          <CheckCircle size={20} strokeWidth={2.5} />
                        </button>

                        {/* 2. Reject Button */}
                        <button
                          disabled={
                            booking.paymentStatus !== "PENDING_VERIFICATION" &&
                            booking.paymentStatus !== "UNPAID"
                          }
                          onClick={() => {
                            setSelectedBooking(booking);
                            setModalType("REJECT");
                          }}
                          className="w-10 h-10 flex items-center justify-center rounded-xl bg-orange-50 text-orange-600 hover:bg-orange-500 hover:text-white transition-all disabled:opacity-30 disabled:grayscale disabled:pointer-events-none"
                          title="สลิปไม่ถูกต้อง"
                        >
                          <XCircle size={20} strokeWidth={2.5} />
                        </button>

                        <div className="w-px h-6 bg-slate-200 mx-1" />

                        {/* 3. Cancel Button */}
                        <button
                          disabled={booking.status === "CANCELLED"}
                          onClick={() => {
                            setSelectedBooking(booking);
                            setModalType("CANCEL");
                          }}
                          className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 text-slate-400 hover:bg-red-500 hover:text-white transition-all disabled:opacity-30 disabled:grayscale disabled:pointer-events-none"
                          title="ยกเลิกการจอง"
                        >
                          <Trash2 size={18} strokeWidth={2.5} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="bg-slate-50/50 px-6 py-4 border-t border-slate-100 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
            หน้า {data?.meta?.page || 1} จาก {data?.meta?.totalPages || 1}
          </span>
          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="px-4 py-2 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl text-xs hover:bg-slate-50 transition-all disabled:opacity-40"
            >
              ก่อนหน้า
            </button>
            <button
              disabled={page >= (data?.meta?.totalPages || 1)}
              onClick={() => setPage(page + 1)}
              className="px-4 py-2 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl text-xs hover:bg-slate-50 transition-all disabled:opacity-40"
            >
              ถัดไป
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {selectedBooking && modalType && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModals}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[40px] shadow-2xl overflow-hidden"
            >
              {modalType === "DETAILS" && (
                <div className="flex flex-col max-h-[90vh]">
                  <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <div>
                      <h3 className="text-2xl font-black text-slate-900 leading-tight">
                        รายละเอียดการจองทัวร์
                      </h3>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-teal-600 text-xs font-black uppercase tracking-widest">
                          {selectedBooking.bookingCode}
                        </span>
                        <div className="w-1 h-1 rounded-full bg-slate-300" />
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${statusColors[selectedBooking.status]}`}
                        >
                          {statusLabels[selectedBooking.status]}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={closeModals}
                      className="w-10 h-10 flex items-center justify-center hover:bg-white rounded-full transition-colors text-slate-400 hover:text-red-500 shadow-sm border border-transparent hover:border-slate-100"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <div className="p-8 overflow-y-auto bg-white scrollbar-hide">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {/* Left Side: Basic Info */}
                      <div className="space-y-6">
                        <section>
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                            ข้อมูลทัวร์
                          </h4>
                          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                            <p className="font-bold text-slate-900 mb-1">
                              {selectedBooking.schedule.tour.name}
                            </p>
                            <p className="text-sm text-slate-500 flex items-center gap-2">
                              🗓️{" "}
                              {new Date(
                                selectedBooking.schedule.startDate,
                              ).toLocaleDateString("th-TH", {
                                dateStyle: "long",
                              })}
                            </p>
                          </div>
                        </section>

                        <section>
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                            ผู้ติดต่อ
                          </h4>
                          <div className="space-y-1 ml-1">
                            <p className="font-bold text-slate-900">
                              {selectedBooking.user?.firstName &&
                              selectedBooking.user?.lastName
                                ? `${selectedBooking.user.firstName} ${selectedBooking.user.lastName}`
                                : selectedBooking.contactName}
                            </p>
                            <p className="text-sm text-slate-500">
                              {selectedBooking.contactEmail}
                            </p>
                            <p className="text-sm text-slate-500">
                              {selectedBooking.contactPhone}
                            </p>
                          </div>
                        </section>

                        {selectedBooking.specialRequest && (
                          <section>
                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                              คำขอพิเศษ
                            </h4>
                            <p className="text-sm text-slate-600 bg-orange-50 p-4 rounded-2xl border border-orange-100 italic">
                              "{selectedBooking.specialRequest}"
                            </p>
                          </section>
                        )}
                      </div>

                      {/* Right Side: Pricing & Status */}
                      <div className="space-y-6">
                        <section>
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                            สรุปค่าใช้จ่าย
                          </h4>
                          <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-xl shadow-slate-900/10">
                            <div className="flex justify-between text-slate-400 text-xs mb-2">
                              <span>ราคาต่อท่าน</span>
                              <span>
                                ฿
                                {Number(
                                  selectedBooking.pricePerPersonSnapshot,
                                ).toLocaleString()}
                              </span>
                            </div>
                            <div className="flex justify-between text-slate-400 text-xs mb-4">
                              <span>จำนวน</span>
                              <span>{selectedBooking.totalPeople} ท่าน</span>
                            </div>
                            <div className="h-px bg-slate-800 mb-4" />
                            <div className="flex justify-between items-end">
                              <span className="text-xs font-bold text-slate-300">
                                ยอดรวมทั้งหมด
                              </span>
                              <span className="text-3xl font-black text-teal-400">
                                ฿{selectedBooking.totalPrice.toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </section>

                        <section>
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                            การชำระเงิน
                          </h4>
                          <div
                            className={`p-4 rounded-2xl border flex flex-col items-center gap-3 ${selectedBooking.paymentStatus === "PAID" ? "bg-teal-50 border-teal-100 text-teal-700" : "bg-orange-50 border-orange-100 text-orange-700"}`}
                          >
                            <span className="text-xs font-black uppercase tracking-widest">
                              {paymentLabels[selectedBooking.paymentStatus]}
                            </span>
                            {selectedBooking.paymentSlipUrl && (
                              <button
                                onClick={() => setModalType("VERIFY")}
                                className="w-full py-2 bg-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2"
                              >
                                <ExternalLink size={12} /> ดูสลิปการโอน
                              </button>
                            )}
                          </div>
                        </section>
                      </div>
                    </div>
                  </div>

                  <div className="p-8 bg-slate-50 border-t border-slate-100 flex gap-4">
                    <button
                      onClick={closeModals}
                      className="flex-1 py-4 bg-white border border-slate-200 text-slate-600 font-bold rounded-2xl hover:bg-slate-100 transition-colors uppercase tracking-widest text-xs"
                    >
                      ปิดหน้าต่าง
                    </button>
                    {selectedBooking.status === "PENDING" && (
                      <button
                        onClick={() => setModalType("CANCEL")}
                        className="flex-1 py-4 bg-red-50 text-red-600 font-bold rounded-2xl hover:bg-red-100 transition-colors uppercase tracking-widest text-xs"
                      >
                        ยกเลิกรายการนี้
                      </button>
                    )}
                    {selectedBooking.status === "CANCELLED" && (
                      <button
                        onClick={handleHardDelete}
                        disabled={deleteMutation.isPending}
                        className="flex-1 py-4 bg-rose-600 text-white font-bold rounded-2xl hover:bg-rose-700 transition-all shadow-xl shadow-rose-600/20 active:scale-95 disabled:opacity-50 uppercase tracking-widest text-xs flex items-center justify-center gap-2"
                      >
                        {deleteMutation.isPending ? (
                          <Loader2 className="animate-spin" />
                        ) : (
                          <>
                            <Trash2 size={16} /> ลบข้อมูลถาวร
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              )}

              {modalType === "VERIFY" && (
                <div className="flex flex-col h-[85vh] md:h-auto">
                  <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <div>
                      <h3 className="text-xl font-black text-slate-900 leading-tight">
                        ตรวจสอบสลิปการชำระเงิน
                      </h3>
                      <p className="text-teal-600 text-xs font-black uppercase tracking-widest mt-1">
                        {selectedBooking.bookingCode}
                      </p>
                    </div>
                    <button
                      onClick={closeModals}
                      className="p-2 hover:bg-white rounded-full transition-colors text-slate-400 hover:text-red-500 border border-transparent hover:border-slate-100 shadow-sm"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <div className="p-8 overflow-y-auto bg-white flex-1">
                    {selectedBooking.paymentStatus === "UNPAID" && (
                      <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-4 animate-pulse">
                        <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 shrink-0">
                          <AlertCircle size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-black text-red-900">
                            ⚠️ ยังไม่มีการส่งสลิป
                          </p>
                          <p className="text-xs text-red-600">
                            ลูกค้ายืนยันการจองแล้ว
                            แต่ยังไม่ได้อัปโหลดหลักฐานการโอนเงิน
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="bg-slate-50 rounded-3xl border border-slate-200 p-3 shadow-inner overflow-hidden mb-8">
                      {selectedBooking.paymentSlipUrl ? (
                        <div className="relative group">
                          <img
                            src={selectedBooking.paymentSlipUrl}
                            alt="Payment Slip"
                            className="w-full h-auto max-h-[480px] object-contain rounded-2xl shadow-sm"
                          />
                          <div className="absolute inset-0 bg-slate-900/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <a
                              href={selectedBooking.paymentSlipUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="bg-white text-slate-900 px-8 py-3 rounded-2xl font-black shadow-2xl flex items-center gap-2 hover:scale-105 transition-transform text-xs uppercase tracking-widest"
                            >
                              <ExternalLink size={18} /> ขยายรูป
                            </a>
                          </div>
                        </div>
                      ) : (
                        <div className="py-24 flex flex-col items-center justify-center text-slate-300">
                          <FileImage size={80} strokeWidth={0.5} />
                          <p className="mt-4 font-black text-[10px] uppercase tracking-[0.2em]">
                            ลูกค้ายังไม่ได้อัปโหลดสลิป
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">
                          ยอดเงินที่ต้องตรงกัน
                        </p>
                        <p className="text-3xl font-black text-slate-900">
                          ฿{selectedBooking.totalPrice.toLocaleString()}
                        </p>
                      </div>
                      <div className="bg-teal-50/50 p-6 rounded-3xl border border-teal-100 flex flex-col justify-center">
                        <p className="text-[10px] font-black uppercase tracking-widest text-teal-600 mb-1">
                          สถานะปัจจุบัน
                        </p>
                        <p
                          className={`font-black uppercase text-sm ${paymentColors[selectedBooking.paymentStatus]}`}
                        >
                          {paymentLabels[selectedBooking.paymentStatus]}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-8 bg-white border-t border-slate-100 flex gap-4">
                    {selectedBooking.paymentStatus === "PENDING_VERIFICATION" ||
                    selectedBooking.paymentStatus === "UNPAID" ? (
                      <div className="flex w-full gap-4">
                        <button
                          onClick={() => setModalType("REJECT")}
                          className="flex-1 py-4 bg-orange-50 text-orange-600 font-bold rounded-2xl hover:bg-orange-100 transition-colors uppercase tracking-widest text-xs"
                        >
                          {selectedBooking.paymentStatus === "UNPAID"
                            ? "ปิดเคส (ไม่ชำระ)"
                            : "สลิปไม่ถูกต้อง"}
                        </button>
                        <button
                          onClick={handleApprove}
                          disabled={approveMutation.isPending}
                          className="flex-[2] py-4 bg-teal-600 text-white font-bold rounded-2xl hover:bg-teal-700 transition-all shadow-xl shadow-teal-600/20 active:scale-95 disabled:opacity-50 uppercase tracking-widest text-xs flex items-center justify-center gap-2"
                        >
                          {approveMutation.isPending ? (
                            <Loader2 className="animate-spin" />
                          ) : (
                            <>
                              <CheckCircle size={18} /> ยืนยันการชำระเงิน
                            </>
                          )}
                        </button>
                      </div>
                    ) : (
                      <div className="flex w-full gap-4">
                        <button
                          onClick={() => setModalType("DETAILS")}
                          className="flex-1 py-4 bg-slate-50 text-slate-600 font-bold rounded-2xl hover:bg-slate-100 transition-colors uppercase tracking-widest text-xs border border-slate-200"
                        >
                          ดูรายละเอียดจอง
                        </button>
                        <button
                          onClick={closeModals}
                          className="flex-1 py-4 bg-white text-slate-400 font-bold rounded-2xl hover:bg-slate-50 transition-colors uppercase tracking-widest text-xs border border-slate-200"
                        >
                          ปิดหน้าต่าง
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {(modalType === "REJECT" || modalType === "CANCEL") && (
                <div className="p-10">
                  <div className="flex items-center gap-5 mb-10">
                    <div
                      className={`w-14 h-14 rounded-3xl flex items-center justify-center shadow-lg ${modalType === "REJECT" ? "bg-orange-100 text-orange-600" : "bg-red-100 text-red-600"}`}
                    >
                      {modalType === "REJECT" ? (
                        <XCircle size={32} />
                      ) : (
                        <AlertCircle size={32} />
                      )}
                    </div>
                    <div>
                      <h3 className="text-2xl font-black text-slate-900 leading-tight">
                        {modalType === "REJECT"
                          ? "ปฏิเสธการชำระเงิน"
                          : "ยกเลิกการจอง"}
                      </h3>
                      <p className="text-slate-500 text-sm font-medium mt-1">
                        โปรดระบุเหตุผลที่ชัดเจนเพื่อให้ลูกค้าทราบ
                      </p>
                    </div>
                  </div>

                  <div className="space-y-8">
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 border-l-4 border-teal-500 pl-3 uppercase tracking-[0.2em] mb-3">
                        {modalType === "REJECT"
                          ? "เหตุผลที่ปฏิเสธ"
                          : "เหตุผลที่ยกเลิก"}
                      </label>
                      <textarea
                        rows={4}
                        autoFocus
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder={
                          modalType === "REJECT"
                            ? "เช่น ยอดเงินไม่ถูกต้อง กรุณาโอนใหม่ให้ครบ ฿..."
                            : "เช่น ทัวร์รอบนี้ถูกยกเลิกเนื่องจากอากาศไม่เอื้ออำนวย..."
                        }
                        className="w-full bg-slate-50 border border-slate-200 rounded-[32px] p-6 text-slate-900 font-bold focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-500/10 placeholder:text-slate-300 transition-all resize-none shadow-inner"
                      />
                    </div>

                    <div className="flex gap-4 pt-4">
                      <button
                        onClick={() => {
                          if (modalType === "REJECT") {
                            setModalType("VERIFY");
                          } else {
                            setModalType("DETAILS");
                          }
                        }}
                        className="flex-1 py-4 text-slate-400 font-bold hover:text-slate-600 transition-colors uppercase tracking-widest text-[10px]"
                      >
                        ย้อนกลับ
                      </button>
                      <button
                        onClick={
                          modalType === "REJECT" ? handleReject : handleCancel
                        }
                        disabled={
                          rejectMutation.isPending || cancelMutation.isPending
                        }
                        className={`flex-[2] py-5 text-white font-black rounded-[24px] transition-all shadow-2xl active:scale-95 disabled:opacity-50 uppercase tracking-widest text-xs flex items-center justify-center gap-2 ${modalType === "REJECT" ? "bg-orange-600 shadow-orange-600/20 hover:bg-orange-700" : "bg-red-600 shadow-red-600/20 hover:bg-red-700"}`}
                      >
                        {rejectMutation.isPending ||
                        cancelMutation.isPending ? (
                          <Loader2 className="animate-spin" />
                        ) : (
                          "ยืนยันดำเนินการ"
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {modalType === "HARD_DELETE" && (
                <div className="p-10">
                  <div className="flex items-center gap-5 mb-10">
                    <div className="w-14 h-14 rounded-3xl flex items-center justify-center shadow-lg bg-rose-100 text-rose-600">
                      <Trash2 size={32} />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black text-rose-600 leading-tight">
                        ยืนยันการลบข้อมูลถาวร
                      </h3>
                      <p className="text-slate-500 text-sm font-medium mt-1">
                        การกระทำนี้ไม่สามารถย้อนกลับได้ (ถอนรากถอนโคน)
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-rose-50 border border-rose-200 p-6 rounded-2xl text-center">
                      <p className="text-slate-600 mb-2">
                        เพื่อยืนยันการลบ กรุณาพิมพ์รหัสต่อไปนี้ให้ถูกต้อง
                      </p>
                      <p className="text-3xl font-black text-rose-600 tracking-widest bg-white inline-block px-6 py-2 rounded-xl shadow-sm border border-rose-100">
                        {deleteCode}
                      </p>
                    </div>

                    <div>
                      <input
                        type="text"
                        autoFocus
                        value={deleteInput}
                        onChange={(e) =>
                          setDeleteInput(e.target.value.toUpperCase())
                        }
                        placeholder="พิมพ์รหัส 5 หลักที่นี่"
                        maxLength={5}
                        className="w-full bg-slate-50 border border-slate-200 rounded-[32px] px-6 py-4 text-center text-xl text-slate-900 font-black focus:bg-white focus:outline-none focus:ring-4 focus:ring-rose-500/10 placeholder:text-slate-300 transition-all shadow-inner uppercase tracking-widest uppercase"
                      />
                    </div>

                    <div className="flex gap-4 pt-4">
                      <button
                        onClick={() => setModalType("DETAILS")}
                        className="flex-1 py-4 text-slate-400 font-bold hover:text-slate-600 transition-colors uppercase tracking-widest text-[10px]"
                      >
                        ย้อนกลับ
                      </button>
                      <button
                        onClick={executeHardDelete}
                        disabled={
                          deleteMutation.isPending || deleteInput !== deleteCode
                        }
                        className="flex-[2] py-5 bg-rose-600 text-white font-black rounded-[24px] hover:bg-rose-700 transition-all shadow-2xl shadow-rose-600/20 active:scale-95 disabled:opacity-50 disabled:active:scale-100 uppercase tracking-widest text-xs flex items-center justify-center gap-2"
                      >
                        {deleteMutation.isPending ? (
                          <Loader2 className="animate-spin" />
                        ) : (
                          "ลบข้อมูลอย่างถาวร"
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
