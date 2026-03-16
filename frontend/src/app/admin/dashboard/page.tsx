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

  // Mutations
  const approveMutation = useMutation({
    mutationFn: ({ bookingId, version }: { bookingId: string; version: number }) =>
      adminApi.approveBooking(bookingId, version),
    onSuccess: () => {
      toast.success("อนุมัติสำเร็จ ✅");
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      setModalState(prev => ({ ...prev, isOpen: false }));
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
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">
            แดชบอร์ด <span className="text-teal-600 text-lg align-top ml-1"></span>
          </h1>
          <p className="text-slate-500 mt-1 font-medium italic">
            "วิเคราะห์ข้อมูลการท่องเที่ยวไทย"
          </p>
        </div>
        <div className="bg-white border border-slate-200 px-4 py-2 rounded-2xl shadow-sm flex items-center gap-3">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
          <span className="text-sm font-bold text-slate-600 uppercase tracking-widest">
            อัปเดตล่าสุด: {kpis?.lastUpdated ? new Date(kpis.lastUpdated).toLocaleTimeString("th-TH") : "ตอนนี้"}
          </span>
        </div>
      </motion.div>

      {/* ── KPI Cards ── */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, idx) => (
          <motion.div
            key={idx}
            whileHover={{ y: -5 }}
            className={`relative overflow-hidden bg-gradient-to-br ${card.color} p-6 rounded-[2.5rem] text-white shadow-xl ${card.shadow}/30 transition-all`}
          >
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-xl" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl">
                  <card.icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex items-center gap-1 text-xs font-black bg-black/10 px-2 py-1 rounded-full uppercase tracking-widest backdrop-blur-sm">
                  <ArrowUpRight className="w-3 h-3" />
                  {card.trend}
                </div>
              </div>
              <p className="text-white/70 text-sm font-black uppercase tracking-[0.2em] mb-1">{card.title}</p>
              <h3 className="text-3xl font-black truncate tracking-tight">{card.value}</h3>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* ── Left 2/3: Massive Pending Approvals Section ── */}
        <motion.div variants={itemVariants} className="xl:col-span-2 flex flex-col gap-6">
          <div className="bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-[0_2px_40px_rgba(0,0,0,0.02)] h-full flex flex-col">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h3 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                  <ShieldAlert className="w-8 h-8 text-rose-500 animate-pulse" />
                  รายการรอตรวจสอบสลิป
                  <span className="bg-rose-50 text-rose-600 text-sm uppercase font-black tracking-widest px-4 py-1.5 rounded-full ring-1 ring-rose-100">
                    {pendingBookings?.length || 0} รายการที่ต้องดำเนินการ
                  </span>
                </h3>
                <p className="text-slate-400 text-sm mt-2 font-bold uppercase tracking-widest">คิวรอกดยืนยัน</p>
              </div>
              <Link
                href="/admin/bookings?paymentStatus=PENDING_VERIFICATION"
                className="flex items-center gap-2 text-slate-400 hover:text-teal-600 font-bold text-xs uppercase tracking-widest transition-all group"
              >
                ดูคิวทั้งหมด
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="flex-1 space-y-6">
              <AnimatePresence mode="popLayout">
                {pendingBookings && pendingBookings.length > 0 ? (
                  pendingBookings.map((booking: any) => (
                    <motion.div
                      key={booking.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="group p-6 bg-slate-50 border border-slate-100 rounded-[2rem] hover:bg-white hover:border-teal-200 hover:shadow-2xl hover:shadow-teal-500/10 transition-all"
                    >
                      <div className="flex flex-col md:flex-row md:items-center gap-6">
                        <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center text-3xl border border-slate-100 shrink-0 group-hover:scale-105 transition-transform duration-500">
                          {getAvatarEmoji(booking.user?.firstName || booking.contactName)}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-1">
                            <p className="font-black text-lg text-slate-900 truncate">
                              {booking.user?.firstName} {booking.user?.lastName || booking.contactName}
                            </p>
                            <span className="bg-slate-200/50 text-slate-500 text-[11px] font-black px-2 py-0.5 rounded uppercase tracking-tighter">
                              #{booking.id.slice(-6)}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 font-bold truncate mb-3 flex items-center gap-2">
                            <Map className="w-3 h-3 text-teal-500" />
                            {booking.schedule?.tour?.name || "ไม่ระบุชื่อทัวร์"}
                          </p>
                          <div className="flex items-center gap-4 text-xs font-black">
                            <span className="text-slate-300 uppercase tracking-widest">ยอดชำระ</span>
                            <span className="text-emerald-600 text-lg font-black tracking-tight">฿{(booking.totalPrice || 0).toLocaleString()}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => handleApprove(booking.id, booking.version)}
                            className="px-8 py-3 bg-slate-900 text-white text-xs font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl shadow-slate-900/10 hover:bg-teal-600 transition-all"
                          >
                            อนุมัติ
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => handleReject(booking.id, booking.version)}
                            className="px-6 py-3 bg-white border border-slate-200 text-slate-400 text-xs font-black uppercase tracking-[0.2em] rounded-2xl hover:border-rose-200 hover:text-rose-500 transition-all"
                          >
                            ปฏิเสธ
                          </motion.button>
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="py-32 flex flex-col items-center gap-6">
                    <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center border-4 border-white shadow-inner">
                      <CheckCircle className="w-12 h-12 text-slate-200" />
                    </div>
                    <div className="text-center">
                      <p className="text-slate-900 text-xl font-black">เคลียร์งานครบแล้ว!</p>
                      <p className="text-slate-400 text-sm font-medium mt-1">ไม่มีรายการที่รอยืนยันสลิปในขณะนี้</p>
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>

        {/* ── Right 1/3: Sidebar Charts & Trends ── */}
        <motion.div variants={itemVariants} className="xl:col-span-1 space-y-8">
          {/* Revenue Area Chart Small */}
          <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-[0_2px_40px_rgba(0,0,0,0.02)]">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">กราฟรายได้</h3>
                <p className="text-xs text-slate-400 font-bold mt-1 uppercase tracking-tighter">ประสิทธิภาพย้อนหลัง 7 วัน</p>
              </div>
              <div className="p-2 bg-teal-50 rounded-xl text-teal-600">
                <Activity className="w-4 h-4" />
              </div>
            </div>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={funnel}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0D9488" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#0D9488" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <RechartsTooltip
                    contentStyle={{ 
                      borderRadius: '20px', 
                      border: 'none', 
                      boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                      fontSize: '10px',
                      fontWeight: '800',
                      textTransform: 'uppercase'
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#0D9488"
                    strokeWidth={4}
                    fill="url(#colorRevenue)"
                    animationDuration={2500}
                    dot={{ fill: '#0D9488', strokeWidth: 2, r: 4, fillOpacity: 1 }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Demographics Pie */}
          <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-3">
              <Users className="w-5 h-5 text-indigo-500" />
              กลุ่มลูกค้า
            </h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={demographics}
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={8}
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
          </div>

          {/* Global Overview Activity */}
          <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/20 rounded-full blur-3xl" />
            <div className="relative z-10 flex flex-col h-full">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-3 text-teal-400">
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
                className="w-full py-4 bg-teal-500 rounded-2xl text-sm font-black shadow-lg shadow-teal-500/20"
              >
                ดูสถิติโดยละเอียด
              </motion.button>
            </div>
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
    </motion.div>
  );
}
