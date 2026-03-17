/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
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
  CalendarX2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { AxiosError } from "axios";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { PremiumSelect } from "@/components/ui/PremiumSelect";
import { PaymentSlipModal } from "@/components/ui/PaymentSlipModal";
import toast from "react-hot-toast";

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
    "VERIFY" | "DETAILS" | null
  >(null);
  const [reason, setReason] = useState("");

  // Safety Modal State
  const [safetyModal, setSafetyModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmText: string;
    type: "danger" | "warning" | "info" | "success";
    requireCode?: boolean;
    verificationCode?: string;
    showInput?: boolean;
    onConfirm: (reason?: string) => void;
  }>({
    isOpen: false,
    title: "",
    description: "",
    confirmText: "",
    type: "info",
    onConfirm: () => {},
  });

  // Fetch available tours for the dropdown
  const { data: toursData } = useQuery({
    queryKey: ["admin", "tours", "list"],
    queryFn: () => adminApi.getTours({}),
    refetchOnWindowFocus: false,
  });

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, paymentStatusFilter, tourFilter]);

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
      toast.success("อนุมัติการจองเรียบร้อยแล้ว ✅");
    },
    onError: (error: AxiosError<any>) => {
      toast.error(error.response?.data?.message || "การอนุมัติล้มเหลว");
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
      toast.success("ปฏิเสธการจองเรียบร้อยแล้ว");
    },
    onError: (error: AxiosError<any>) => {
      toast.error(error.response?.data?.message || "การปฏิเสธล้มเหลว");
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
      toast.success("ยกเลิกการจองเรียบร้อยแล้ว");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "การยกเลิกล้มเหลว");
      closeModals();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.hardDeleteBooking(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "kpis"] });
      closeModals();
      toast.success("ลบข้อมูลการจองออกจากระบบอย่างถาวรแล้ว 🔥");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "การลบล้มเหลว");
    },
  });

  const closeModals = () => {
    setSelectedBooking(null);
    setModalType(null);
    setReason("");
    setSafetyModal(prev => ({ ...prev, isOpen: false }));
  };

  const handleApprove = (booking: any) => {
    setSafetyModal({
      isOpen: true,
      title: "อนุมัติการจอง?",
      description: `คุณตรวจสอบสลิปของ "${booking.bookingCode}" และยืนยันว่ายอดชำระถูกต้องแล้วใช่หรือไม่?`,
      confirmText: "ยืนยันการอนุมัติ",
      type: "success",
      onConfirm: () => approveMutation.mutate({ id: booking.id, version: booking.version }),
    });
  };

  const handleRejectAction = (booking: any) => {
    setSafetyModal({
      isOpen: true,
      title: "ปฏิเสธสลิปการโอนเงิน?",
      description: "แจ้งลูกค้าให้ทราบถึงเหตุผลที่ปฏิเสธ เช่น ภาพไม่ชัด หรือ ยอดไม่ตรง",
      confirmText: "ส่งข้อมูลปฏิเสธ",
      type: "warning",
      showInput: true,
      onConfirm: (reason) => {
        if (!reason) return toast.error("กรุณาระบุเหตุผล");
        rejectMutation.mutate({ id: booking.id, version: booking.version, reason });
      },
    });
  };

  const handleCancelAction = (booking: any) => {
    setSafetyModal({
      isOpen: true,
      title: "ยกเลิกการจองนี้?",
      description: "การยกเลิกจะทำให้สถานะการจองกลายเป็น 'CANCELLED' และไม่สามารถย้อนกลับได้",
      confirmText: "ยืนยันการยกเลิก",
      type: "danger",
      showInput: true,
      onConfirm: (reason) => {
        if (!reason) return toast.error("กรุณาระบุเหตุผล");
        cancelMutation.mutate({ id: booking.id, version: booking.version, reason });
      },
    });
  };

  const handleHardDelete = (booking: any) => {
    const code = Math.random().toString(36).substring(2, 7).toUpperCase();
    setSafetyModal({
      isOpen: true,
      title: "ลบข้อมูลถาวร! (CRITICAL)",
      description: `คำเตือน: การลบข้อมูลจอง "${booking.bookingCode}" จะทำให้ข้อมูลหายไปจากดาต้าเบสทันที ไม่สามารถกู้คืนได้`,
      confirmText: "ลบข้อมูลอย่างถาวร",
      type: "danger",
      requireCode: true,
      verificationCode: code,
      onConfirm: () => deleteMutation.mutate(booking.id),
    });
  };

  const statusColors: Record<string, string> = {
    PENDING: "bg-amber-50 text-amber-600 border-amber-100 mb-2",
    CONFIRMED: "bg-emerald-50 text-emerald-600 border-emerald-100",
    CANCELLED: "bg-rose-50 text-rose-600 border-rose-100",
    REFUND_REQUESTED: "bg-orange-50 text-orange-700 border-orange-200 animate-pulse",
  };

  const statusLabels: Record<string, string> = {
    PENDING: "รอการดำเนินการ",
    CONFIRMED: "ยืนยันแล้ว",
    CANCELLED: "ยกเลิกแล้ว",
    REFUND_REQUESTED: "⚠️ ขอคืนเงิน",
  };

  const paymentColors: Record<string, string> = {
    UNPAID: "bg-slate-100 text-slate-500",
    PENDING_VERIFICATION: "bg-orange-50 text-orange-600 border-orange-100",
    PAID: "bg-teal-50 text-teal-600 border-teal-100",
    REJECTED: "bg-rose-50 text-rose-600 border-rose-100",
    REFUNDED: "bg-indigo-50 text-indigo-600 border-indigo-100",
  };

  const paymentLabels: Record<string, string> = {
    UNPAID: "ยังไม่ชำระเงิน",
    PENDING_VERIFICATION: "รอตรวจสอบสลิป",
    PAID: "ตรวจสอบแล้ว",
    REJECTED: "ถูกปฏิเสธ",
    REFUNDED: "คืนเงินแล้ว",
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="space-y-8 pb-20"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="flex flex-col">
          <h1 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight">
            การจองวันนี้
          </h1>
          <p className="text-slate-500 mt-1 font-semibold flex items-center gap-1.5 text-[10px] md:text-sm">
            <CheckCircle className="w-3.5 h-3.5 text-teal-500" />
            ตรวจสอบและอนุมัติรายการล่าสุด
          </p>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div variants={itemVariants} className="bg-white p-3 md:p-6 rounded-2xl md:rounded-[2rem] shadow-[0_2px_40px_rgba(0,0,0,0.02)] border border-slate-100 flex flex-col md:flex-row gap-3 md:gap-4 items-center z-20 relative">
        <div className="relative flex-1 w-full group">
          <Search className="w-4 h-4 md:w-5 md:h-5 absolute left-4 md:left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-500 transition-colors" />
          <input
            type="text"
            placeholder="ค้นหา..."
            className="w-full pl-11 md:pl-14 pr-4 py-2.5 md:py-3.5 rounded-xl md:rounded-2xl bg-slate-50/50 border border-slate-100 focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-500/5 text-[11px] md:text-sm font-bold text-slate-700 transition-all placeholder:text-slate-400"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 md:flex md:flex-row gap-2 md:gap-4 w-full md:w-auto">
          <div className="col-span-2 md:col-auto">
            <PremiumSelect
              value={tourFilter}
              onChange={setTourFilter}
              options={[
                { label: "ทัวร์ทั้งหมด", value: "" },
                ...(toursData?.data?.map((tour: { id: string; name: string }) => ({
                  label: tour.name,
                  value: tour.id,
                })) || []),
              ]}
            />
          </div>
          <PremiumSelect
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: "การจอง", value: "" },
              { label: "ดำเนินการ", value: "PENDING" },
              { label: "ยืนยันแล้ว", value: "CONFIRMED" },
              { label: "ยกเลิกแล้ว", value: "CANCELLED" },
            ]}
          />
          <PremiumSelect
            value={paymentStatusFilter}
            onChange={setPaymentStatusFilter}
            options={[
              { label: "การเงิน", value: "" },
              { label: "รอสลิป", value: "PENDING_VERIFICATION" },
              { label: "ชำระแล้ว", value: "PAID" },
              { label: "ค้างชำระ", value: "UNPAID" },
              { label: "ปฏิเสธ", value: "REJECTED" },
            ]}
          />
        </div>
      </motion.div>

      {/* Table & Card Container */}
      <motion.div variants={itemVariants} className="bg-white rounded-2xl md:rounded-[2.5rem] shadow-[0_4px_40px_rgba(0,0,0,0.03)] border border-slate-100 overflow-hidden">
        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto min-h-[500px]">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-slate-50/50 text-slate-400 font-bold uppercase text-xs tracking-wider border-b border-slate-100">
              <tr>
                <th className="px-8 py-6 text-center w-32">การดำเนินการ</th>
                <th className="px-8 py-6">ลูกค้า</th>
                <th className="px-8 py-6">ข้อมูลทัวร์</th>
                <th className="px-8 py-6">ราคารวม</th>
                <th className="px-8 py-6">ตรวจสอบสลิป</th>
                <th className="px-8 py-6 w-1/4 text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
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
                <AnimatePresence mode="popLayout">
                  {data?.data?.map((booking: any) => (
                    <motion.tr
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      key={booking.id}
                      className="group hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="px-8 py-6 text-center">
                        <button
                          onClick={() => {
                            setSelectedBooking(booking);
                            setModalType("DETAILS");
                          }}
                          className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all shadow-sm group-hover:shadow-md border border-white/20 ${statusColors[booking.status]}`}
                        >
                          {statusLabels[booking.status]}
                        </button>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex flex-col">
                          <span className="font-black text-slate-900 leading-tight text-base">
                            {booking.user?.firstName && booking.user?.lastName
                              ? `${booking.user.firstName} ${booking.user.lastName}`
                              : booking.contactName || "ไม่ระบุชื่อ"}
                          </span>
                          <span className="text-sm font-medium text-slate-400 mt-0.5">
                            {booking.user?.email || booking.contactEmail}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex flex-col">
                          <span className="text-[11px] font-black text-teal-600 mb-1 tracking-wider uppercase bg-teal-50 px-2 py-0.5 rounded w-fit">
                            #{booking.bookingCode}
                          </span>
                          <span className="font-bold text-slate-800 text-sm truncate max-w-[200px]">
                            {booking.schedule.tour.name}
                          </span>
                          <span className="text-xs text-slate-400 font-bold mt-1">
                            📅{" "}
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
                      <td className="px-8 py-6">
                        <div className="flex flex-col">
                          <span className="font-black text-emerald-600 text-lg tracking-tight">
                            ฿{booking.totalPrice.toLocaleString()}
                          </span>
                          <span className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                            {booking.totalPeople} ท่าน
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex flex-col gap-1 items-center">
                          <button
                            onClick={() => {
                              setSelectedBooking(booking);
                              setModalType("VERIFY");
                            }}
                            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-sm group-hover:shadow-md border border-white/10 ${paymentColors[booking.paymentStatus]}`}
                          >
                            {paymentLabels[booking.paymentStatus]}
                          </button>
                          {booking.payments && booking.payments.length > 0 && (
                            <span className="text-[10px] text-slate-400 font-bold mt-1 tracking-wide">
                              {booking.payments[0].method === "PROMPTPAY"
                                ? "คิวอาร์พร้อมเพย์"
                                : booking.payments[0].method === "CARD"
                                ? "บัตรเครดิต/เดบิต"
                                : "โอนแนบสลิป"}
                            </span>
                          )}
                          {!booking.payments?.length && booking.paymentSlipKey && (
                            <span className="text-[10px] text-slate-400 font-bold mt-1 tracking-wide">
                              โอนแนบสลิป
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex justify-center gap-2 items-center flex-nowrap w-full">
                          {/* 1. Approve Button */}
                          <button
                            disabled={
                              booking.paymentStatus !== "PENDING_VERIFICATION" &&
                              booking.paymentStatus !== "UNPAID"
                            }
                            onClick={() => handleApprove(booking)}
                            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-emerald-50 text-emerald-600 hover:bg-emerald-500 hover:text-white transition-all font-black text-xs disabled:opacity-30 disabled:grayscale disabled:pointer-events-none whitespace-nowrap"
                            title="อนุมัติ"
                          >
                            <CheckCircle size={14} className="stroke-[3px]" />
                            <span className="hidden xl:inline tracking-wide font-bold">อนุมัติ</span>
                          </button>

                          <button
                            disabled={
                              booking.paymentStatus !== "PENDING_VERIFICATION" &&
                              booking.paymentStatus !== "UNPAID"
                            }
                            onClick={() => handleRejectAction(booking)}
                            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-orange-50 text-orange-600 hover:bg-orange-500 hover:text-white transition-all font-black text-xs disabled:opacity-30 disabled:grayscale disabled:pointer-events-none whitespace-nowrap"
                            title="ปฏิเสธ"
                          >
                            <XCircle size={14} className="stroke-[3px]" />
                            <span className="hidden xl:inline tracking-wide font-bold">ปฏิเสธ</span>
                          </button>

                          <div className="w-px h-6 bg-slate-100 mx-1 self-center" />

                          <button
                            disabled={booking.status === "CANCELLED"}
                            onClick={() => handleCancelAction(booking)}
                            className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-50/50 text-slate-400 hover:bg-rose-50 hover:text-rose-500 transition-all disabled:opacity-30 disabled:grayscale disabled:pointer-events-none whitespace-nowrap flex-shrink-0"
                            title="ยกเลิกการจอง"
                          >
                            <CalendarX2 size={16} className="stroke-[2px]" />
                          </button>

                          <button
                            onClick={() => handleHardDelete(booking)}
                            className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-50/50 text-slate-300 hover:bg-red-500 hover:text-white transition-all group/trash shadow-sm flex-shrink-0"
                            title="ลบข้อมูลถาวร"
                          >
                            <Trash2 size={16} className="stroke-[2.5px] group-hover/trash:animate-bounce" />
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
            <div className="py-20 text-center">
              <Loader2 className="w-8 h-8 animate-spin mx-auto text-teal-500 opacity-20" />
            </div>
          ) : data?.data?.length === 0 ? (
            <div className="py-20 text-center text-slate-400 font-medium">
              ไม่พบข้อมูลการจอง
            </div>
          ) : (
            <div className="flex flex-col">
              {data?.data?.map((booking: any) => (
                <div key={booking.id} className="p-3 md:p-4 space-y-2.5 hover:bg-slate-50/50 transition-colors">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex flex-col min-w-0 flex-1">
                      <span className="text-[8px] font-black text-teal-600 mb-0.5 tracking-wider uppercase bg-teal-50 px-1.5 py-0.5 rounded w-fit shrink-0">
                        #{booking.bookingCode}
                      </span>
                      <span className="font-bold text-slate-900 text-[13px] md:text-sm leading-tight truncate">
                        {booking.user?.firstName && booking.user?.lastName
                          ? `${booking.user.firstName} ${booking.user.lastName}`
                          : booking.contactName || "ไม่ระบุชื่อ"}
                      </span>
                      <span className="text-[9px] md:text-[10px] font-medium text-slate-400 truncate">
                        {booking.user?.email || booking.contactEmail}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedBooking(booking);
                        setModalType("DETAILS");
                      }}
                      className={`px-2 py-1 shrink-0 rounded-md text-[8px] font-black uppercase tracking-wider border border-white/20 ${statusColors[booking.status]}`}
                    >
                      {statusLabels[booking.status]}
                    </button>
                  </div>

                  <div className="bg-slate-50/60 rounded-xl p-3 space-y-1.5 border border-slate-100/50">
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-700 truncate flex-1">
                        {booking.schedule.tour.name}
                      </span>
                      <span className="text-[8px] text-slate-400 font-bold whitespace-nowrap">
                        📅 {new Date(booking.schedule.startDate).toLocaleDateString("th-TH")}
                      </span>
                    </div>
                    <div className="flex justify-between items-end">
                      <div className="flex flex-col">
                        <span className="text-[8px] text-slate-400 font-bold uppercase tracking-widest leading-none mb-0.5">ยอดรวม</span>
                        <span className="font-black text-emerald-600 text-base tracking-tight">
                          ฿{booking.totalPrice.toLocaleString()}
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedBooking(booking);
                          setModalType("VERIFY");
                        }}
                        className={`px-2.5 py-1 rounded-md text-[8px] font-black uppercase tracking-wider border border-white/10 ${paymentColors[booking.paymentStatus]}`}
                      >
                        {paymentLabels[booking.paymentStatus]}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      disabled={
                        booking.paymentStatus !== "PENDING_VERIFICATION" &&
                        booking.paymentStatus !== "UNPAID"
                      }
                      onClick={() => handleApprove(booking)}
                      className="flex items-center justify-center gap-1 py-2 rounded-lg bg-emerald-50 text-emerald-600 font-black text-[9px] uppercase tracking-wider disabled:opacity-30 border border-emerald-100/50"
                    >
                      <CheckCircle size={11} strokeWidth={3} />
                      อนุมัติ
                    </button>
                    <button
                      disabled={
                        booking.paymentStatus !== "PENDING_VERIFICATION" &&
                        booking.paymentStatus !== "UNPAID"
                      }
                      onClick={() => handleRejectAction(booking)}
                      className="flex items-center justify-center gap-1 py-2 rounded-lg bg-orange-50 text-orange-600 font-black text-[9px] uppercase tracking-wider disabled:opacity-30 border border-orange-100/50"
                    >
                      <XCircle size={11} strokeWidth={3} />
                      ปฏิเสธ
                    </button>
                    <button
                      disabled={booking.status === "CANCELLED"}
                      onClick={() => handleCancelAction(booking)}
                      className="flex items-center justify-center gap-1 py-2 rounded-lg bg-slate-50 text-slate-500 font-bold text-[9px] uppercase tracking-wider disabled:opacity-30 border border-slate-200/50"
                    >
                      <CalendarX2 size={11} strokeWidth={2.5} />
                      ยกเลิกจอง
                    </button>
                    <button
                      onClick={() => handleHardDelete(booking)}
                      className="flex items-center justify-center gap-1 py-2 rounded-lg bg-red-50 text-red-500 font-bold text-[9px] uppercase tracking-wider border border-red-100/50"
                    >
                      <Trash2 size={11} strokeWidth={2.5} />
                      ลบถาวร
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Premium Pagination */}
        {data?.meta?.total && data.meta.total > 10 && (
          <div className="px-8 py-6 bg-slate-50/50 border-t border-slate-50 flex items-center justify-between">
            <p className="text-sm font-bold text-slate-400">
              หน้า <span className="text-slate-900">{data.meta.page}</span> จาก <span className="text-slate-900">{data.meta.totalPages}</span>
            </p>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              >
                ก่อนหน้า
              </button>
              <button
                disabled={page >= (data.meta.totalPages || 1)}
                onClick={() => setPage(page + 1)}
                className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              >
                ถัดไป
              </button>
            </div>
          </div>
        )}
      </motion.div>

      <AnimatePresence>
        {selectedBooking && modalType === "DETAILS" && (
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
              <div className="flex flex-col max-h-[90vh]">
                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 leading-tight">
                      รายละเอียดการจองทัวร์
                    </h3>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-teal-600 text-xs font-black uppercase tracking-wider">
                        {selectedBooking.bookingCode}
                      </span>
                      <div className="w-1 h-1 rounded-full bg-slate-300" />
                      <span
                        className={`px-2 py-0.5 rounded-md text-xs font-black uppercase ${statusColors[selectedBooking.status]}`}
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
                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">
                          ข้อมูลทัวร์
                        </h4>
                        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                          <p className="font-bold text-slate-900 mb-1">
                            {selectedBooking.schedule?.tour?.name || "ไม่ทราบชื่อทัวร์"}
                          </p>
                          <p className="text-sm text-slate-500 flex items-center gap-2">
                            🗓️{" "}
                            {selectedBooking.schedule?.startDate && new Date(
                              selectedBooking.schedule.startDate,
                            ).toLocaleDateString("th-TH", {
                              dateStyle: "long",
                            })}
                          </p>
                        </div>
                      </section>

                      <section>
                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">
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
                          <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">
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
                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">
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
                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">
                          การชำระเงิน
                        </h4>
                        <div
                          className={`p-4 rounded-2xl border flex flex-col items-center gap-3 ${selectedBooking.paymentStatus === "PAID" ? "bg-teal-50 border-teal-100 text-teal-700" : "bg-orange-50 border-orange-100 text-orange-700"}`}
                        >
                          <span className="text-xs font-black uppercase tracking-wider">
                            {paymentLabels[selectedBooking.paymentStatus]}
                          </span>
                          {selectedBooking.paymentSlipUrl && (
                            <button
                              onClick={() => setModalType("VERIFY")}
                              className="w-full py-2 bg-white rounded-xl text-xs font-black uppercase tracking-wider shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2"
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
                    className="flex-1 py-4 bg-white border border-slate-200 text-slate-600 font-bold rounded-2xl hover:bg-slate-100 transition-colors uppercase tracking-wider text-xs"
                  >
                    ปิดหน้าต่าง
                  </button>
                  {selectedBooking.status === "PENDING" && (
                    <button
                      onClick={() => handleCancelAction(selectedBooking)}
                      className="flex-1 py-4 bg-red-50 text-red-600 font-bold rounded-2xl hover:bg-red-100 transition-colors uppercase tracking-wider text-xs"
                    >
                      ยกเลิกรายการนี้
                    </button>
                  )}
                  {selectedBooking.status === "CANCELLED" && (
                    <button
                      onClick={() => handleHardDelete(selectedBooking)}
                      className="flex-1 py-4 bg-rose-600 text-white font-bold rounded-2xl hover:bg-rose-700 transition-all shadow-xl shadow-rose-600/20 active:scale-95 disabled:opacity-50 uppercase tracking-wider text-xs flex items-center justify-center gap-2"
                    >
                      <Trash2 size={16} /> ลบข้อมูลถาวร
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <PaymentSlipModal
        isOpen={selectedBooking && modalType === "VERIFY"}
        onClose={closeModals}
        booking={selectedBooking}
        onApprove={() => {
          if (selectedBooking) handleApprove(selectedBooking);
        }}
        onReject={() => {
          if (selectedBooking) handleRejectAction(selectedBooking);
        }}
        isLoading={approveMutation.isPending || rejectMutation.isPending}
      />

      <ConfirmationModal
        isOpen={safetyModal.isOpen}
        onClose={() => setSafetyModal(prev => ({ ...prev, isOpen: false }))}
        onConfirm={safetyModal.onConfirm}
        title={safetyModal.title}
        description={safetyModal.description}
        confirmText={safetyModal.confirmText}
        type={safetyModal.type}
        requireCode={safetyModal.requireCode}
        verificationCode={safetyModal.verificationCode}
        showInput={safetyModal.showInput}
        isRequired={safetyModal.showInput}
      />
    </motion.div>
  );
}
