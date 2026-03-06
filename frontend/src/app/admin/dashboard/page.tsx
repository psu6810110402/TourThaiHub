/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/admin.api";
import toast from "react-hot-toast";
import Link from "next/link";
import {
  Loader2,
  TrendingUp,
  Users,
  DollarSign,
  CalendarCheck,
  ChevronRight,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

// ── Status badge helpers ──────────────────────────────────────────
function getStatusBadge(status: string, paymentStatus: string) {
  if (status === "CONFIRMED" && paymentStatus === "PAID") {
    return {
      label: "ยืนยันแล้ว",
      bg: "bg-emerald-50",
      text: "text-emerald-600",
      border: "border-emerald-200",
    };
  }
  if (paymentStatus === "PENDING_VERIFICATION") {
    return {
      label: "รอชำระเงิน",
      bg: "bg-amber-50",
      text: "text-amber-600",
      border: "border-amber-200",
    };
  }
  if (status === "CANCELLED") {
    return {
      label: "ยกเลิก",
      bg: "bg-red-50",
      text: "text-red-500",
      border: "border-red-200",
    };
  }
  return {
    label: "รอดำเนินการ",
    bg: "bg-gray-50",
    text: "text-gray-500",
    border: "border-gray-200",
  };
}

// ── Avatar emoji by gender or random ──────────────────────────────
function getAvatarEmoji(name: string) {
  // Simple hash-based avatar selection
  const emojis = ["👨", "👩", "🧑", "👱", "👲"];
  const hash = name.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return emojis[hash % emojis.length];
}

export default function AdminDashboardPage() {
  const queryClient = useQueryClient();

  // 1. Fetch KPIs with 15s polling
  const { data: kpis, isLoading: isKpisLoading } = useQuery({
    queryKey: ["admin", "kpis"],
    queryFn: adminApi.getKPIs,
    refetchInterval: 15_000,
  });

  // 2. Fetch Demographics
  const { data: demographics, isLoading: isDemoLoading } = useQuery({
    queryKey: ["admin", "demographics"],
    queryFn: adminApi.getDemographics,
    refetchInterval: 60_000 * 60,
  });

  // 3. Fetch Funnel
  const { data: funnel, isLoading: isFunnelLoading } = useQuery({
    queryKey: ["admin", "funnel"],
    queryFn: adminApi.getPromotionFunnel,
    refetchInterval: 60_000 * 60,
  });

  // 4. Fetch Recent Bookings (latest 8 for the dashboard list)
  const { data: recentBookingsData, isLoading: isBookingsLoading } = useQuery({
    queryKey: ["admin", "recent-bookings"],
    queryFn: () => adminApi.getBookings({ page: 1, limit: 8 }),
    refetchInterval: 30_000,
  });

  const recentBookings = recentBookingsData?.data || [];

  // Approve Mutation
  const approveMutation = useMutation({
    mutationFn: ({
      bookingId,
      version,
    }: {
      bookingId: string;
      version: number;
    }) => adminApi.approveBooking(bookingId, version),
    onSuccess: () => {
      toast.success("อนุมัติสำเร็จ ✅");
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: () => {
      toast.error("เกิดข้อผิดพลาด กรุณารีเฟรช");
    },
  });

  // Reject Mutation
  const rejectMutation = useMutation({
    mutationFn: ({
      bookingId,
      version,
      reason,
    }: {
      bookingId: string;
      version: number;
      reason: string;
    }) => adminApi.rejectBooking(bookingId, { version, reason }),
    onSuccess: () => {
      toast.success("ปฏิเสธสำเร็จ");
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: () => {
      toast.error("เกิดข้อผิดพลาด กรุณารีเฟรช");
    },
  });

  const handleApprove = (bookingId: string, version: number) => {
    if (!confirm("ยืนยันการอนุมัติการชำระเงิน?")) return;
    approveMutation.mutate({ bookingId, version });
  };

  const handleReject = (bookingId: string, version: number) => {
    const reason = prompt("เหตุผลที่ปฏิเสธ:");
    if (!reason) return;
    rejectMutation.mutate({ bookingId, version, reason });
  };

  if (isKpisLoading || isDemoLoading || isFunnelLoading || isBookingsLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ── Header ─────────────────────────────────────────────── */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-gray-900">
          แดชบอร์ด
        </h1>
        <p className="text-gray-500">ยินดีต้อนรับสู่ศูนย์จัดการทัวร์ของคุณ</p>
        <p className="text-xs text-gray-400 mt-1">
          อัปเดตล่าสุด:{" "}
          {kpis?.lastUpdated
            ? new Date(kpis.lastUpdated).toLocaleTimeString("th-TH")
            : "ไม่ระบุ"}{" "}
          (อัปเดตอัตโนมัติทุก 15 วินาที)
        </p>
      </div>

      {/* ── KPI Cards ──────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-500 rounded-xl">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-400 font-medium">รายได้รวม</p>
            <h3 className="text-2xl font-bold text-gray-900">
              ฿{(kpis?.totalRevenue || 0).toLocaleString()}
            </h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-orange-50 text-orange-500 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-400 font-medium">
              ทัวร์ที่เปิดอยู่
            </p>
            <h3 className="text-2xl font-bold text-gray-900">
              {kpis?.activeTours || 0}
            </h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-green-50 text-green-500 rounded-xl">
            <CalendarCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-400 font-medium">ที่ว่างคงเหลือ</p>
            <h3 className="text-2xl font-bold text-gray-900">
              {kpis?.totalAvailableSeats || 0}
            </h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-red-50 text-red-500 rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-400 font-medium">รอการตรวจสอบ</p>
            <h3 className="text-2xl font-bold text-gray-900">
              {kpis?.pendingVerifications || 0}
            </h3>
          </div>
        </div>
      </div>

      {/* ── การจองล่าสุด (Recent Bookings — matching screenshot) ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Section Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            📋 การจองล่าสุด
          </h2>
          <Link
            href="/admin/bookings"
            className="text-sm font-semibold text-cyan-500 hover:text-cyan-600 flex items-center gap-1 transition"
          >
            ดูทั้งหมด
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Booking List */}
        <div className="divide-y divide-gray-50">
          {recentBookings.length === 0 ? (
            <div className="flex items-center justify-center py-16 text-gray-400 text-sm">
              ยังไม่มีการจอง
            </div>
          ) : (
            recentBookings.map((booking: any) => {
              const badge = getStatusBadge(
                booking.status,
                booking.paymentStatus,
              );
              const isPending =
                booking.paymentStatus === "PENDING_VERIFICATION";
              const displayName =
                booking.contactName ||
                `${booking.user?.firstName || ""} ${booking.user?.lastName || ""}`.trim() ||
                "ไม่ระบุชื่อ";
              const tourName =
                booking.tourNameSnapshot ||
                booking.schedule?.tour?.name ||
                "ไม่ระบุทัวร์";

              return (
                <div
                  key={booking.id}
                  className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50/50 transition-colors"
                >
                  {/* Avatar */}
                  <div className="w-12 h-12 bg-sky-50 rounded-full flex items-center justify-center text-2xl flex-shrink-0">
                    {getAvatarEmoji(displayName)}
                  </div>

                  {/* Name & Tour */}
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-800 text-base truncate">
                      {displayName}
                    </p>
                    <p className="text-sm text-gray-400 truncate">
                      {tourName.length > 25
                        ? tourName.slice(0, 25) + "..."
                        : tourName}
                    </p>
                  </div>

                  {/* Status Badge + Price */}
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <span
                      className={`
                        px-3 py-1 rounded-full text-xs font-semibold border
                        ${badge.bg} ${badge.text} ${badge.border}
                      `}
                    >
                      {badge.label}
                    </span>
                    <span className="text-base font-bold text-cyan-500">
                      ฿{Number(booking.netPrice || 0).toLocaleString()}
                    </span>
                  </div>

                  {/* Action Buttons — only for pending */}
                  {isPending && (
                    <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleApprove(booking.id, booking.version);
                        }}
                        disabled={approveMutation.isPending}
                        className="w-9 h-9 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-500 rounded-full flex items-center justify-center transition disabled:opacity-50"
                        title="อนุมัติ"
                      >
                        <CheckCircle2 className="w-5 h-5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleReject(booking.id, booking.version);
                        }}
                        disabled={rejectMutation.isPending}
                        className="w-9 h-9 bg-red-50 hover:bg-red-100 border border-red-200 text-red-400 rounded-full flex items-center justify-center transition disabled:opacity-50"
                        title="ปฏิเสธ"
                      >
                        <XCircle className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ── Charts Row ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Funnel Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6">
            สถิติการใช้โปรโมชั่น
          </h3>
          <div className="h-80 w-full">
            {funnel && funnel.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={funnel}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <RechartsTooltip />
                  <Bar dataKey="value" fill="#00A99D" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-sm text-gray-400">
                ไม่มีข้อมูลโปรโมชั่น
              </div>
            )}
          </div>
        </div>

        {/* Demographics Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6">
            ข้อมูลเชิงประชากรผู้เข้าร่วม (เพศชาย/หญิง)
          </h3>
          <div className="h-80 w-full">
            {demographics && demographics.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={demographics}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {demographics.map(
                      (
                        entry: { name: string; value: number },
                        index: number,
                      ) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ),
                    )}
                  </Pie>
                  <RechartsTooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-sm text-gray-400">
                ไม่มีข้อมูลประชากร
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
