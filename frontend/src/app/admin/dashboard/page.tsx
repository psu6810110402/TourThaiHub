/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/admin.api";
import toast from "react-hot-toast";
import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import {
  Loader2,
  TrendingUp,
  Users,
  DollarSign,
  CalendarCheck,
  ChevronRight,
  ShieldAlert,
  ArrowUpRight,
  Activity,
  CreditCard,
  CheckCircle,
  XCircle,
  Map,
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
  AreaChart,
  Area,
} from "recharts";
import { PaymentSlipModal } from "@/components/ui/PaymentSlipModal";

const COLORS = ["#0D9488", "#10B981", "#3B82F6", "#F59E0B", "#EF4444"];

// ── Status badge helpers ──────────────────────────────────────────
function getAvatarEmoji(name: string) {
  const emojis = ["👨", "👩", "🧑", "👱", "👲"];
  const hash = (name || "").split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return emojis[hash % emojis.length];
}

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

export default function AdminDashboardPage() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [modalState, setModalState] = useState<{
    id: string | null;
    version: number | null;
    isOpen: boolean;
    type: "approve" | "reject" | null;
  }>({
    id: null,
    version: null,
    isOpen: false,
    type: null,
  });

  // 1. Fetch KPIs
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

  // 4. Fetch Pending Verifications
  const { data: pendingBookings, isLoading: isPendingLoading } = useQuery({
    queryKey: ["admin", "pending-verifications"],
    queryFn: adminApi.getPendingVerification,
    refetchInterval: 15_000,
  });

  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);

  // Mutations
  const approveMutation = useMutation({
    mutationFn: ({ bookingId, version }: { bookingId: string; version: number }) =>
      adminApi.approveBooking(bookingId, version),
    onSuccess: () => {
      toast.success("อนุมัติสำเร็จ ✅");
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      setModalState(prev => ({ ...prev, isOpen: false }));
      setSelectedBooking(null);
    },
    onError: () => toast.error("เกิดข้อผิดพลาด กรุณารีเฟรช"),
  });

  const rejectMutation = useMutation({
    mutationFn: ({ bookingId, version, reason }: { bookingId: string; version: number; reason: string }) =>
      adminApi.rejectBooking(bookingId, { version, reason }),
    onSuccess: () => {
      toast.success("ปฏิเสธสำเร็จ");
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      setModalState(prev => ({ ...prev, isOpen: false }));
      setSelectedBooking(null);
    },
    onError: () => toast.error("เกิดข้อผิดพลาด กรุณารีเฟรช"),
  });

  const handleApprove = (bookingId: string, version: number) => {
    setModalState({ id: bookingId, version, isOpen: true, type: "approve" });
  };

  const handleReject = (bookingId: string, version: number) => {
    setModalState({ id: bookingId, version, isOpen: true, type: "reject" });
  };

  const onConfirmAction = (reason?: string) => {
    if (!modalState.id || modalState.version === null) return;
    
    if (modalState.type === "approve") {
      approveMutation.mutate({ bookingId: modalState.id, version: modalState.version });
    } else if (modalState.type === "reject") {
      if (!reason) return;
      rejectMutation.mutate({ bookingId: modalState.id, version: modalState.version, reason });
    }
  };

  if (isKpisLoading || isDemoLoading || isFunnelLoading || isPendingLoading) {
    return (
      <div className="flex flex-col justify-center items-center py-40 gap-4">
        <Loader2 className="h-12 w-12 animate-spin text-teal-500" />
        <p className="text-slate-400 font-medium animate-pulse">กำลังโหลดข้อมูลแดชบอร์ด...</p>
      </div>
    );
  }

  const statCards = [
    {
      title: "รายได้วันนี้",
      value: `฿${(kpis?.todayRevenue || 0).toLocaleString()}`,
      icon: DollarSign,
      trend: "+12.5%",
      color: "from-teal-500 to-emerald-600",
      shadow: "shadow-teal-200"
    },
    {
      title: "การจองวันนี้",
      value: (kpis?.todayBookings || 0).toString(),
      icon: CalendarCheck,
      trend: "+5",
      color: "from-blue-500 to-indigo-600",
      shadow: "shadow-blue-200"
    },
    {
      title: "ที่ว่างคงเหลือ",
      value: (kpis?.totalAvailableSeats || 0).toString(),
      icon: Users,
      trend: "อัปเดตแล้ว",
      color: "from-amber-500 to-orange-600",
      shadow: "shadow-amber-200"
    },
    {
      title: "อัตราการชำระ",
      value: `${kpis?.conversionRate || 0}%`,
      icon: TrendingUp,
      trend: "ดีเยี่ยม",
      color: "from-rose-500 to-rose-600",
      shadow: "shadow-rose-200"
    }
  ];

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="space-y-8"
    >
      {/* ── Welcome Header ── */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight">
            แดชบอร์ด
          </h1>
          <p className="text-slate-500 mt-0.5 md:mt-1 font-medium italic text-xs md:text-base">
            "วิเคราะห์ข้อมูลการท่องเที่ยวไทย"
          </p>
        </div>
        <div className="bg-white border border-slate-200 px-3 md:px-4 py-1.5 md:py-2 rounded-xl md:rounded-2xl shadow-sm flex items-center gap-2 md:gap-3 w-fit">
          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
          <span className="text-[10px] md:text-sm font-bold text-slate-600 uppercase tracking-wider">
            อัปเดต: {kpis?.lastUpdated ? new Date(kpis.lastUpdated).toLocaleTimeString("th-TH") : "รอรับข้อมูล..."}
          </span>
        </div>
      </motion.div>

      {/* ── KPI Cards ── */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-2 md:gap-6">
        {statCards.map((card, idx) => (
          <motion.div
            key={idx}
            whileHover={{ y: -5 }}
            className={`relative overflow-hidden bg-gradient-to-br ${card.color} p-3 md:p-6 rounded-[1.2rem] md:rounded-[2.5rem] text-white shadow-xl ${card.shadow}/30 transition-all`}
          >
            <div className="absolute -right-4 -top-4 w-12 h-12 md:w-24 md:h-24 bg-white/10 rounded-full blur-xl" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-2 md:mb-6">
                <div className="p-1.5 md:p-3 bg-white/20 backdrop-blur-md rounded-lg md:rounded-2xl">
                  <card.icon className="w-3.5 h-3.5 md:w-5 md:h-5 text-white" />
                </div>
                <div className="flex items-center gap-0.5 md:gap-1 text-[7px] md:text-[10px] font-bold bg-black/10 px-1.5 md:px-2 py-0.5 md:py-1 rounded-full uppercase tracking-wider backdrop-blur-sm">
                  <ArrowUpRight className="w-2 h-2 md:w-3 md:h-3" />
                  {card.trend}
                </div>
              </div>
              <p className="text-white/70 text-[7px] md:text-[10px] font-bold uppercase tracking-wider mb-0 md:mb-1">{card.title}</p>
              <h3 className="text-lg md:text-3xl font-black truncate tracking-tight">{card.value}</h3>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* ── Pending Approvals Section ── */}
      <motion.div variants={itemVariants} className="w-full">
        <div className="bg-white border border-slate-200 rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-10 shadow-[0_2px_40px_rgba(0,0,0,0.02)] h-full flex flex-col">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 md:mb-10">
            <div>
              <h3 className="text-xl md:text-2xl font-black text-slate-900 flex items-center gap-3">
                <ShieldAlert className="w-6 h-6 md:w-8 md:h-8 text-rose-500 animate-pulse" />
                รายการรอตรวจสอบสลิป
                <span className="hidden lg:inline-block bg-rose-50 text-rose-600 text-[10px] uppercase font-bold tracking-wider px-3 py-1 rounded-full ring-1 ring-rose-100">
                  {pendingBookings?.length || 0} เคส
                </span>
              </h3>
              <p className="text-slate-400 text-[10px] md:text-sm mt-1 md:mt-2 font-bold uppercase tracking-wider">คิวรอกดยืนยัน</p>
            </div>
            <Link
              href="/admin/bookings?paymentStatus=PENDING_VERIFICATION"
              className="flex items-center gap-2 text-teal-600 hover:text-teal-700 font-bold text-[10px] md:text-xs uppercase tracking-widest transition-all group"
            >
              ดูสถิติ
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="flex-1 space-y-4 md:space-y-6 overflow-x-auto pb-4 custom-scrollbar">
            <div className="min-w-[800px] xl:min-w-0 space-y-4 md:space-y-6">
              <AnimatePresence mode="popLayout">
                {pendingBookings && pendingBookings.length > 0 ? (
                  pendingBookings.map((booking: any) => (
                    <motion.div
                      key={booking.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="group p-5 md:p-6 bg-slate-50 border border-slate-100 rounded-[1.5rem] md:rounded-[2rem] hover:bg-white hover:border-teal-200 hover:shadow-2xl hover:shadow-teal-500/10 transition-all"
                    >
                      <div className="flex items-center gap-6 md:gap-8">
                        {/* Avatar & Slip Preview */}
                        <div className="flex gap-4 shrink-0">
                          <div className="w-14 h-14 md:w-20 md:h-20 bg-white rounded-2xl md:rounded-3xl shadow-sm flex items-center justify-center text-2xl md:text-4xl border border-slate-100 shrink-0 group-hover:scale-105 transition-transform duration-500">
                            {getAvatarEmoji(booking.user?.firstName || booking.contactName)}
                          </div>
                          
                          {booking.paymentSlipUrl ? (
                            <div 
                              className="relative w-14 h-14 md:w-20 md:h-20 rounded-2xl md:rounded-3xl overflow-hidden border-2 border-white shadow-md group-hover:rotate-3 transition-transform cursor-zoom-in" 
                              onClick={() => setSelectedBooking(booking)}
                            >
                              <img src={booking.paymentSlipUrl} className="w-full h-full object-cover" alt="Slip" />
                              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <ArrowUpRight className="w-5 h-5 text-white" />
                              </div>
                            </div>
                          ) : (
                            <div className="w-14 h-14 md:w-20 md:h-20 rounded-2xl md:rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center bg-slate-100/30">
                              <CreditCard className="w-4 h-4 md:w-5 md:h-5 text-slate-300" />
                              <span className="text-[7px] md:text-[8px] font-black text-slate-400 mt-1 uppercase tracking-tighter">รอสลิป</span>
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center flex-wrap gap-2 md:gap-3 mb-1 md:mb-2">
                            <p className="font-black text-base md:text-xl text-slate-900 truncate">
                              {booking.user?.firstName || booking.contactName} {booking.user?.lastName || ''}
                            </p>
                            <span className={`text-[8px] md:text-[10px] font-black px-2 md:px-3 py-0.5 md:py-1 rounded-full uppercase tracking-widest ${
                              booking.paymentStatus === 'PENDING_VERIFICATION' 
                                ? 'bg-amber-100 text-amber-700' 
                                : 'bg-slate-200 text-slate-600'
                            }`}>
                              {booking.paymentStatus === 'PENDING_VERIFICATION' ? 'ตรวจสอบสลิป' : 'รอแจ้งโอน'}
                            </span>
                          </div>
                          
                          <div className="space-y-0.5">
                            <p className="text-xs md:text-sm text-slate-500 font-bold truncate flex items-center gap-2">
                              {booking.schedule?.tour?.name || "ไม่ระบุชื่อทัวร์"}
                            </p>
                            <p className="text-[9px] md:text-[11px] text-slate-400 font-bold uppercase tracking-widest">
                              ID: <span className="text-slate-900">#{booking.bookingCode}</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-6 md:gap-10 shrink-0">
                          <div className="flex flex-col items-end">
                            <span className="text-slate-400 uppercase tracking-widest text-[8px] md:text-[10px] font-black mb-1">ยอดชำระ</span>
                            <span className="text-emerald-600 text-lg md:text-3xl font-black tracking-tight leading-none text-right">
                              ฿{(booking.netPrice || booking.totalPrice || 0).toLocaleString()}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 md:gap-3">
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleApprove(booking.id, booking.version)}
                              className="h-10 md:h-14 px-4 md:px-8 bg-slate-900 text-white text-[9px] md:text-[11px] font-black uppercase tracking-[0.15em] md:tracking-[0.2em] rounded-xl md:rounded-2xl shadow-xl shadow-slate-900/10 hover:bg-teal-600 transition-all flex items-center gap-2 group/btn"
                            >
                              <CheckCircle className="w-3.5 h-3.5 md:w-4 md:h-4 group-hover/btn:scale-125 transition-transform" />
                              อนุมัติ
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleReject(booking.id, booking.version)}
                              className="h-10 md:h-14 px-3 md:px-4 bg-white border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200 rounded-xl md:rounded-2xl transition-all"
                              title="ปฏิเสธ"
                            >
                              <XCircle className="w-4 h-4 md:w-5 md:h-5" />
                            </motion.button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="py-20 md:py-32 flex flex-col items-center gap-4 md:gap-6">
                    <div className="w-20 h-20 md:w-24 md:h-24 bg-slate-50 rounded-full flex items-center justify-center border-4 border-white shadow-inner">
                      <CheckCircle className="w-10 h-10 md:w-12 md:h-12 text-slate-200" />
                    </div>
                    <div className="text-center">
                      <p className="text-slate-900 text-lg md:text-xl font-black">เรียบร้อย!</p>
                      <p className="text-slate-400 text-xs md:text-sm font-medium mt-1">ไม่มีสลิปที่รอตรวจสอบ</p>
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Charts & Trends Section ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        <motion.div variants={itemVariants} className="bg-white border border-slate-200 rounded-[2rem] md:rounded-[2.5rem] p-5 md:p-8 shadow-[0_2px_40px_rgba(0,0,0,0.02)] min-w-0">
          <div className="flex items-center justify-between mb-6 md:mb-8">
            <div>
              <h3 className="text-[10px] md:text-xs font-bold text-slate-900 uppercase tracking-wider">กราฟรายได้</h3>
              <p className="text-[8px] md:text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-tight">ย้อนหลัง 7 วัน</p>
            </div>
            <div className="p-2 bg-teal-50 rounded-xl text-teal-600 shrink-0">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="h-40 md:h-48 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <AreaChart data={funnel} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0D9488" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#0D9488" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" hide />
                <YAxis hide />
                <RechartsTooltip
                  contentStyle={{ 
                    borderRadius: '15px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                    fontSize: '9px',
                    fontWeight: '800',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#0D9488"
                  strokeWidth={3}
                  fill="url(#colorRevenue)"
                  animationDuration={1500}
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Demographics Pie */}
        <motion.div variants={itemVariants} className="bg-white border border-slate-200 rounded-[2rem] md:rounded-[2.5rem] p-5 md:p-8 shadow-sm min-w-0">
          <h3 className="text-sm md:text-lg font-black text-slate-900 mb-6 flex items-center gap-2 md:gap-3">
            <Users className="w-4 h-4 md:w-5 md:h-5 text-indigo-500" />
            กลุ่มลูกค้า
          </h3>
          <div className="h-40 md:h-48 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart>
                <Pie
                  data={demographics}
                  innerRadius={35}
                  outerRadius={60}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {demographics?.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                  ))}
                </Pie>
                <RechartsTooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Global Overview Activity */}
        <motion.div variants={itemVariants} className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden md:col-span-2 xl:col-span-1">
          <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/20 rounded-full blur-3xl" />
          <div className="relative z-10 flex flex-col h-full">
            <h3 className="text-lg font-black mb-6 flex items-center gap-3 text-teal-400">
              <CreditCard className="w-5 h-5" />
              สถานะภาพรวมระบบ
            </h3>

            <div className="space-y-4 mb-8">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <span className="text-slate-400 text-sm font-bold uppercase tracking-widest">ทัวร์ที่เปิดอยู่</span>
                <span className="text-white font-black">24</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm font-bold uppercase tracking-widest">สุขภาพระบบ</span>
                <span className="text-emerald-400 font-bold">ปกติ</span>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => router.push("/admin/dashboard?view=full")}
              className="mt-auto w-full py-4 bg-teal-500 rounded-2xl text-sm font-black shadow-lg shadow-teal-500/20"
            >
              ดูสถิติโดยละเอียด
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* Premium Confirmation Modals */}
      <ConfirmationModal
        isOpen={modalState.isOpen && modalState.type === "approve"}
        onClose={() => setModalState(prev => ({ ...prev, isOpen: false }))}
        onConfirm={onConfirmAction}
        title="อนุมัติการจอง"
        description="กรุณาตรวจสอบความถูกต้องของสลิปโอนเงินก่อนทำการอนุมัติ คุณยืนยันที่จะอนุมัติการจองนี้ใช่หรือไม่?"
        confirmText="ยืนยันการอนุมัติ"
        type="success"
        isLoading={approveMutation.isPending}
      />

      <ConfirmationModal
        isOpen={modalState.isOpen && modalState.type === "reject"}
        onClose={() => setModalState(prev => ({ ...prev, isOpen: false }))}
        onConfirm={onConfirmAction}
        title="ปฏิเสธการจอง"
        description="คุณต้องการปฏิเสธการจองนี้ใช่หรือไม่? กรุณาระบุเหตุผลด้านล่างเพื่อแจ้งให้ลูกค้าทราบ"
        confirmText="ยืนยันการปฏิเสธ"
        type="danger"
        showInput={true}
        isRequired={true}
        inputPlaceholder="ระบุเหตุผลที่ปฏิเสธ (เช่น สลิปไม่ครบบางส่วน...)"
        isLoading={rejectMutation.isPending}
      />
      <PaymentSlipModal
        isOpen={!!selectedBooking}
        onClose={() => setSelectedBooking(null)}
        booking={selectedBooking}
        onApprove={() => {
          if (selectedBooking) {
            handleApprove(selectedBooking.id, selectedBooking.version);
          }
        }}
        onReject={() => {
          if (selectedBooking) {
            handleReject(selectedBooking.id, selectedBooking.version);
          }
        }}
        isLoading={approveMutation.isPending || rejectMutation.isPending}
      />
    </motion.div>
  );
}
