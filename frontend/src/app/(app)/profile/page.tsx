/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import {
  User,
  Mail,
  Phone,
  Shield,
  Calendar,
  Pencil,
  Save,
  X,
  Loader2,
  CheckCircle,
  MapPin,
  Clock,
  CreditCard,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import Link from "next/link";

export default function ProfilePage() {
  const { user: authUser, setUser } = useAuthStore();
  const queryClient = useQueryClient();

  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
  });

  // Fetch user profile
  const { data: profileData, isLoading } = useQuery({
    queryKey: ["user", "profile"],
    queryFn: async () => {
      const res = await api.get("/users/me");
      return res.data?.data || res.data;
    },
  });

  // Fetch user bookings
  const { data: bookingsData } = useQuery({
    queryKey: ["user", "bookings"],
    queryFn: async () => {
      const res = await api.get("/bookings/my-bookings");
      return res.data?.data || res.data || [];
    },
  });

  const user = profileData;

  useEffect(() => {
    if (user) {
      setForm({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        phone: user.phone || "",
        email: user.email || "",
      });
    }
  }, [user]);

  // Update profile mutation
  const updateMutation = useMutation({
    mutationFn: async (data: typeof form) => {
      const res = await api.patch("/users/me", data);
      return res.data?.data || res.data;
    },
    onSuccess: (updatedUser: any) => {
      toast.success("บันทึกข้อมูลสำเร็จ");
      setIsEditing(false);
      queryClient.invalidateQueries({ queryKey: ["user", "profile"] });
      // Update auth store
      if (updatedUser) {
        setUser({
          ...authUser!,
          firstName: updatedUser.firstName,
          lastName: updatedUser.lastName,
          email: updatedUser.email,
        });
      }
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "บันทึกไม่สำเร็จ");
    },
  });

  const handleSave = () => {
    updateMutation.mutate(form);
  };

  const handleCancel = () => {
    setIsEditing(false);
    if (user) {
      setForm({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        phone: user.phone || "",
        email: user.email || "",
      });
    }
  };

  const statusBadge = (status: string, paymentStatus: string) => {
    if (status === "CONFIRMED" && paymentStatus === "PAID")
      return { label: "ยืนยันแล้ว", color: "bg-emerald-100 text-emerald-700" };
    if (paymentStatus === "PENDING_VERIFICATION")
      return { label: "รอตรวจสอบ", color: "bg-amber-100 text-amber-700" };
    if (status === "CANCELLED")
      return { label: "ยกเลิก", color: "bg-rose-100 text-rose-700" };
    return { label: "รอชำระ", color: "bg-slate-100 text-slate-600" };
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-teal-500" />
      </div>
    );
  }

  const bookings = bookingsData || [];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* ═══ Profile Card ═══ */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-600 via-teal-500 to-emerald-500 p-8 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml,...')] opacity-10" />
          <div className="relative flex items-center gap-6">
            <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-3xl font-black border-2 border-white/30 shadow-lg">
              {user?.firstName?.[0] || "U"}
            </div>
            <div>
              <h1 className="text-2xl font-black">
                {user?.firstName} {user?.lastName}
              </h1>
              <p className="text-teal-100 text-sm font-medium mt-1">
                {user?.email}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <span className="px-3 py-0.5 bg-white/20 rounded-full text-xs font-bold backdrop-blur-sm">
                  {user?.role === "ADMIN"
                    ? "👑 ผู้ดูแลระบบ"
                    : "🎒 นักท่องเที่ยว"}
                </span>
                <span className="px-3 py-0.5 bg-white/20 rounded-full text-xs font-bold backdrop-blur-sm">
                  สมาชิกตั้งแต่{" "}
                  {user?.createdAt
                    ? new Date(user.createdAt).toLocaleDateString("th-TH", {
                        month: "short",
                        year: "numeric",
                      })
                    : "-"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Info */}
        <div className="p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <User className="w-5 h-5 text-teal-600" />
              ข้อมูลส่วนตัว
            </h2>
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 px-4 py-2 bg-teal-50 text-teal-600 text-xs font-bold rounded-xl hover:bg-teal-100 transition"
              >
                <Pencil className="w-3.5 h-3.5" />
                แก้ไข
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCancel}
                  className="flex items-center gap-1 px-4 py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl hover:bg-slate-200 transition"
                >
                  <X className="w-3.5 h-3.5" />
                  ยกเลิก
                </button>
                <button
                  onClick={handleSave}
                  disabled={updateMutation.isPending}
                  className="flex items-center gap-1 px-4 py-2 bg-teal-600 text-white text-xs font-bold rounded-xl hover:bg-teal-700 transition disabled:opacity-50"
                >
                  {updateMutation.isPending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  บันทึก
                </button>
              </div>
            )}
          </div>

          <AnimatePresence mode="wait">
            {isEditing ? (
              <motion.div
                key="edit"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-5"
              >
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block">
                    ชื่อ
                  </label>
                  <input
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none transition"
                    value={form.firstName}
                    onChange={(e) =>
                      setForm({ ...form, firstName: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block">
                    นามสกุล
                  </label>
                  <input
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none transition"
                    value={form.lastName}
                    onChange={(e) =>
                      setForm({ ...form, lastName: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block">
                    อีเมล
                  </label>
                  <input
                    type="email"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none transition"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block">
                    เบอร์โทร
                  </label>
                  <input
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none transition"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                  />
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="view"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-5"
              >
                <InfoField
                  icon={<User className="w-4 h-4" />}
                  label="ชื่อ"
                  value={user?.firstName || "-"}
                />
                <InfoField
                  icon={<User className="w-4 h-4" />}
                  label="นามสกุล"
                  value={user?.lastName || "-"}
                />
                <InfoField
                  icon={<Mail className="w-4 h-4" />}
                  label="อีเมล"
                  value={user?.email || "-"}
                />
                <InfoField
                  icon={<Phone className="w-4 h-4" />}
                  label="เบอร์โทร"
                  value={user?.phone || "ยังไม่ได้กรอก"}
                />
                <InfoField
                  icon={<Shield className="w-4 h-4" />}
                  label="สิทธิ์"
                  value={
                    user?.role === "ADMIN" ? "ผู้ดูแลระบบ" : "นักท่องเที่ยว"
                  }
                />
                <InfoField
                  icon={<Calendar className="w-4 h-4" />}
                  label="วันที่สมัคร"
                  value={
                    user?.createdAt
                      ? new Date(user.createdAt).toLocaleDateString("th-TH", {
                          dateStyle: "long",
                        })
                      : "-"
                  }
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* ═══ Booking History ═══ */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100"
      >
        <div className="p-8 border-b border-slate-50 bg-slate-50/50">
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-teal-600" />
            ประวัติการจอง
          </h2>
          <p className="text-xs text-slate-400 font-bold mt-1">
            {bookings.length} รายการ
          </p>
        </div>

        <div className="p-6">
          {bookings.length === 0 ? (
            <div className="text-center py-16">
              <MapPin className="w-12 h-12 text-slate-200 mx-auto mb-3" />
              <p className="text-sm font-bold text-slate-400">
                ยังไม่มีประวัติการจอง
              </p>
              <Link
                href="/tours"
                className="inline-block mt-4 px-6 py-2 bg-teal-600 text-white text-xs font-bold rounded-xl hover:bg-teal-700 transition"
              >
                สำรวจทัวร์
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map((booking: any) => {
                const badge = statusBadge(
                  booking.status,
                  booking.paymentStatus,
                );
                return (
                  <Link
                    key={booking.id}
                    href={`/bookings/${booking.id}`}
                    className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-teal-200 transition group"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-12 h-12 bg-teal-100 text-teal-600 rounded-xl flex items-center justify-center flex-shrink-0">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-800 truncate text-sm group-hover:text-teal-700 transition">
                          {booking.schedule?.tour?.name || "ทัวร์"}
                        </p>
                        <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {booking.schedule?.startDate
                              ? new Date(
                                  booking.schedule.startDate,
                                ).toLocaleDateString("th-TH", {
                                  day: "numeric",
                                  month: "short",
                                })
                              : "-"}
                          </span>
                          <span className="font-bold text-teal-600">
                            {booking.totalPeople} คน
                          </span>
                          <span className="text-[10px] font-black text-slate-300 uppercase tracking-wider">
                            {booking.bookingCode}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="font-bold text-slate-800 text-sm">
                        ฿{Number(booking.totalPrice).toLocaleString()}
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black ${badge.color}`}
                      >
                        {badge.label}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

// ── Reusable Info Field ──
function InfoField({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 bg-slate-50 rounded-xl p-4 border border-slate-100">
      <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-600 flex items-center justify-center flex-shrink-0 mt-0.5">
        {icon}
      </div>
      <div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
          {label}
        </p>
        <p className="font-bold text-slate-800 mt-0.5">{value}</p>
      </div>
    </div>
  );
}
