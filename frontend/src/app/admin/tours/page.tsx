"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/admin.api";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import {
  Loader2,
  Plus,
  AlertCircle,
  CalendarX2,
  Trash2,
  Pencil,
  Copy,
  Users,
  Calendar,
  Clock,
  X,
  ChevronDown,
  ChevronUp,
  Search,
  Sparkles,
  Save,
  ChevronRight,
  AlertTriangle,
} from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { CATEGORIES } from "@/lib/thai-provinces";
import ScheduleManager from "@/components/features/admin/ScheduleManager";

export default function AdminToursPage() {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get("search");

  const [selectedSchedule, setSelectedSchedule] = useState<any | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelProgress, setCancelProgress] = useState<number | null>(null);
  const [cancelStatus, setCancelStatus] = useState<string | null>(null);

  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    onConfirm: (reason?: string) => void;
    type: "success" | "danger" | "warning" | "info";
    confirmText?: string;
    showInput?: boolean;
    isRequired?: boolean;
    requireCode?: boolean;
    verificationCode?: string;
  }>({
    isOpen: false,
    title: "",
    description: "",
    onConfirm: () => {},
    type: "info",
  });

  const toggleStatusMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      return adminApi.updateTour(id, { isActive });
    },
    onSuccess: () => {
      toast.success("อัปเดตสถานะสำเร็จ");
      queryClient.invalidateQueries({ queryKey: ["admin", "tours"] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "อัปเดตสถานะไม่สำเร็จ");
    },
  });

  const [addScheduleFor, setAddScheduleFor] = useState<any | null>(null);
  const [expandedTour, setExpandedTour] = useState<string | null>(null);
  const [tourSearch, setTourSearch] = useState("");
  
  // Advanced Filter state
  const [selectedCategory, setSelectedCategory] = useState<string>("ทั้งหมด");
  const [selectedSort, setSelectedSort] = useState<string>("newest");
  const [showInactive, setShowInactive] = useState<boolean>(true);

  useEffect(() => {
    if (urlSearch) {
      setTourSearch(urlSearch);
    }
  }, [urlSearch]);

  // New schedule form state
  const [schedStartDate, setSchedStartDate] = useState("");
  const [schedEndDate, setSchedEndDate] = useState("");
  const [schedStartTime, setSchedStartTime] = useState("");
  const [schedEndTime, setSchedEndTime] = useState("");
  const [schedTimeSlotName, setSchedTimeSlotName] = useState("");
  const [schedMaxSeats, setSchedMaxSeats] = useState(20);
  const [schedPrice, setSchedPrice] = useState("");

  const { data: tours, isLoading } = useQuery({
    queryKey: ["admin", "tours", tourSearch, selectedCategory, selectedSort, showInactive],
    queryFn: () =>
      adminApi.getTours({
        search: tourSearch || undefined,
        category: selectedCategory !== "ทั้งหมด" ? selectedCategory : undefined,
        sortBy: selectedSort,
        all: showInactive,
      }),
  });

  const softDeleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.softDeleteTour(id),
    onSuccess: () => {
      toast.success("ลบข้อมูลทัวร์เรียบร้อยแล้ว");
      queryClient.invalidateQueries({ queryKey: ["admin", "tours"] });
    },

    onError: (err: any) =>
      toast.error(err.response?.data?.message || "ไม่สามารถลบข้อมูลทัวร์ได้"),
  });

  const [cloneModalFor, setCloneModalFor] = useState<any | null>(null);
  const [cloneForm, setCloneForm] = useState({
    name: "",
    price: "",
    category: "",
    location: "",
    type: "PACKAGE",
    startDate: "",
    endDate: "",
    startTime: "",
    endTime: "",
  });

  const cloneWithDataMutation = useMutation({
    mutationFn: (data: { id: string; payload: any }) =>
      adminApi.cloneTourWithData(data.id, data.payload),
    onSuccess: () => {
      toast.success("โคลนและสร้างทัวร์ใหม่สำเร็จ!");
      setCloneModalFor(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "tours"] });
    },
    onError: (err: any) =>
      toast.error(err.response?.data?.message || "โคลนทัวร์ล้มเหลว"),
  });

  const deleteScheduleMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteSchedule(id),
    onSuccess: () => {
      toast.success("ลบรอบการเดินทางเรียบร้อยแล้ว");
      queryClient.invalidateQueries({ queryKey: ["admin", "tours"] });
    },
    onError: (err: any) =>
      toast.error(err.response?.data?.message || "ไม่สามารถลบรอบการเดินทางได้"),
  });

  const handleAddSchedule = async (tour: any) => {
    if (!schedStartDate) return toast.error("กรุณาเลือกวันเริ่มต้น");

    try {
      const payload: Parameters<typeof adminApi.createSchedule>[0] = {
        tourId: tour.id,
        startDate: new Date(schedStartDate).toISOString(),
        maxSeats: schedMaxSeats,
        price: schedPrice ? parseFloat(schedPrice) : tour.price,
      };

      if (schedEndDate) payload.endDate = new Date(schedEndDate).toISOString();
      if (schedStartTime) payload.startTime = schedStartTime;
      if (schedEndTime) payload.endTime = schedEndTime;
      if (schedTimeSlotName) payload.timeSlotName = schedTimeSlotName;

      await adminApi.createSchedule(payload);

      toast.success("เพิ่มรอบการเดินทางสำเร็จ!");
      setAddScheduleFor(null);
      resetScheduleForm();
      queryClient.invalidateQueries({ queryKey: ["admin", "tours"] });
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || err.message || "เกิดข้อผิดพลาด",
      );
    }
  };

  const resetScheduleForm = () => {
    setSchedStartDate("");
    setSchedEndDate("");
    setSchedStartTime("");
    setSchedEndTime("");
    setSchedTimeSlotName("");
    setSchedMaxSeats(20);
    setSchedPrice("");
  };

  const startMassCancel = async () => {
    if (!selectedSchedule || !cancelReason)
      return toast.error("กรุณาระบุเหตุผลในการยกเลิก");

    try {
      setCancelStatus("STARTING");
      setCancelProgress(0);
      await adminApi.massCancelSchedule(selectedSchedule.id, cancelReason);

      const eventSource = new EventSource(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/schedules/${selectedSchedule.id}/cancel-progress`,
      );

      eventSource.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data?.data) {
          setCancelProgress(data.data.progress);
          setCancelStatus(data.data.state);
          if (data.data.state === "completed" || data.data.progress >= 100) {
            eventSource.close();
            toast.success("ยกเลิกและคืนเงินสำเร็จ!");
            setTimeout(() => {
              setSelectedSchedule(null);
              setCancelProgress(null);
              setCancelStatus(null);
              setCancelReason("");
              queryClient.invalidateQueries({ queryKey: ["admin", "tours"] });
            }, 2000);
          }
        }
      };

      eventSource.onerror = () => eventSource.close();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "ไม่สามารถยกเลิกได้");
      setCancelStatus(null);
      setCancelProgress(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-5xl font-black text-slate-900 tracking-tight">
            จัดการทัวร์
          </h1>
          <p className="text-slate-500 mt-2 font-bold italic text-lg">
            "บริหารจัดการแพ็คเกจและรอบการเดินทางทั้งหมด"
          </p>
        </div>
        <Link
          href="/admin/tours/create"
          className="flex items-center gap-3 px-8 py-5 bg-slate-900 hover:bg-teal-600 text-white font-black text-sm uppercase tracking-[0.2em] rounded-2xl transition-all shadow-xl shadow-slate-900/10 active:scale-95 group"
        >
          <Plus className="w-6 h-6 group-hover:rotate-90 transition-transform" />
          เพิ่มทัวร์ใหม่
        </Link>
      </div>

      {/* Filters & Search - Advanced Style */}
      <div className="bg-white p-8 rounded-[2.5rem] shadow-[0_2px_40px_rgba(0,0,0,0.02)] border border-slate-100 space-y-6">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="relative flex-1 group">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-500 transition-colors" />
            <input
              type="text"
              placeholder="ค้นหาชื่อทัวร์ หรือสถานที่..."
              className="w-full pl-14 pr-6 py-5 rounded-2xl bg-slate-50/50 border-transparent border focus:bg-white focus:ring-4 focus:ring-teal-500/5 focus:border-teal-500/20 text-base font-bold transition-all outline-none"
              value={tourSearch}
              onChange={(e) => setTourSearch(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">หมวดหมู่</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-slate-50/50 border-transparent border focus:bg-white focus:border-teal-500/20 rounded-xl px-4 py-3 text-xs font-bold outline-none transition-all"
              >
                <option value="ทั้งหมด">หมวดหมู่ทั้งหมด</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">เรียงตาม</label>
              <select
                value={selectedSort}
                onChange={(e) => setSelectedSort(e.target.value)}
                className="bg-slate-50/50 border-transparent border focus:bg-white focus:border-teal-500/20 rounded-xl px-4 py-3 text-xs font-bold outline-none transition-all"
              >
                <option value="newest">ใหม่ที่สุด</option>
                <option value="price_asc">ราคา: ต่ำ - สูง</option>
                <option value="price_desc">ราคา: สูง - ต่ำ</option>
                <option value="popularity_desc">ยอดนิยม</option>
              </select>
            </div>

            <div className="flex items-center gap-3 mt-auto mb-2 px-2">
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={showInactive}
                  onChange={(e) => setShowInactive(e.target.checked)}
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-500"></div>
                <span className="ml-3 text-xs font-bold text-slate-600">แสดงรายการที่ปิด</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden min-h-[400px]">
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-teal-500" />
          </div>
        ) : tours?.data?.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-slate-500">
            <AlertCircle className="w-12 h-12 mb-4 text-slate-300" />
            <p className="font-medium text-lg text-slate-600">
              ไม่พบข้อมูลทัวร์
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {}
            {tours?.data?.map((tour: any) => (
              <div
                key={tour.id}
                className="hover:bg-slate-50/30 transition-colors"
              >
                {/* ── Tour Header Row ───────────────────────── */}
                <div className="flex items-center justify-between px-8 py-6">
                  <div className="flex items-center gap-6 flex-1 min-w-0">
                    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-xl shadow-inner border border-slate-100 shrink-0">
                      {tour.category === "SEA" ? "🌊" : tour.category === "MOUNTAIN" ? "⛰️" : "🏛️"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3">
                        <h3 className="font-black text-slate-900 text-lg truncate tracking-tight">
                          {tour.name}
                        </h3>
                        <span
                          className={`px-3 py-1 text-[11px] font-black uppercase tracking-widest rounded-full ring-1 ${tour.type === "ONE_DAY" ? "bg-amber-50 text-amber-600 ring-amber-100" : "bg-indigo-50 text-indigo-600 ring-indigo-100"}`}
                        >
                          {tour.type === "ONE_DAY" ? "ทัวร์วันเดียว" : "แพ็คเกจ"}
                        </span>
                        <span
                          className={`px-3 py-1 text-[11px] font-black uppercase tracking-widest rounded-full ring-1 ${tour.isActive ? "bg-emerald-50 text-emerald-600 ring-emerald-100" : "bg-rose-50 text-rose-600 ring-rose-100"}`}
                        >
                          {tour.isActive ? "เปิดใช้งาน" : "ปิด"}
                        </span>
                      </div>
                      <p className="text-sm text-slate-400 mt-1 font-bold uppercase tracking-widest flex items-center gap-2">
                        <span>{tour.location}</span>
                        <span className="w-1 h-1 rounded-full bg-slate-300" />
                        <span className="text-teal-600 font-black">฿{Number(tour.price).toLocaleString()}</span>
                        <span className="w-1 h-1 rounded-full bg-slate-300" />
                        <span>{tour.duration}</span>
                        <span className="w-1 h-1 rounded-full bg-slate-300" />
                        <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded text-xs">{tour.schedules?.length || 0} รอบ</span>
                      </p>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center gap-3 px-8">
                    {/* Status Toggle */}
                    <button
                      onClick={() => toggleStatusMutation.mutate({ 
                        id: tour.id, 
                        isActive: !tour.isActive 
                      })}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all border ${
                        tour.isActive 
                          ? 'bg-emerald-50 border-emerald-100 text-emerald-600' 
                          : 'bg-slate-50 border-slate-200 text-slate-400'
                      }`}
                      title={tour.isActive ? "ปิดการจำหน่าย" : "เปิดการจำหน่าย"}
                    >
                      <div className={`w-2 h-2 rounded-full ${tour.isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                      <span className="text-[10px] font-black uppercase tracking-widest">
                        {tour.isActive ? "ONLINE" : "HIDDEN"}
                      </span>
                    </button>

                    <div className="w-px h-6 bg-slate-100 mx-1" />

                    <button
                      onClick={() =>
                        setExpandedTour(
                          expandedTour === tour.id ? null : tour.id,
                        )
                      }
                      className={`p-3 rounded-xl transition-all ${expandedTour === tour.id ? 'bg-teal-50 text-teal-600' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}`}
                    >
                      {expandedTour === tour.id ? (
                        <ChevronUp className="w-5 h-5" />
                      ) : (
                        <ChevronDown className="w-5 h-5" />
                      )}
                    </button>
                    <button
                      onClick={() => {
                        setAddScheduleFor(tour);
                        setSchedPrice(String(tour.price));
                      }}
                      className="p-3 text-slate-400 hover:bg-teal-50 hover:text-teal-600 rounded-xl transition-all"
                      title="เพิ่มรอบ"
                    >
                      <Calendar className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => {
                        setCloneModalFor(tour);
                        setCloneForm({
                          name: `${tour.name} (คัดลอก)`,
                          price: String(tour.price),
                          category: tour.category || "",
                          location: tour.location || "",
                          type: tour.type,
                          startDate: tour.startDate
                            ? new Date(tour.startDate)
                                .toISOString()
                                .split("T")[0]
                            : "",
                          endDate: tour.endDate
                            ? new Date(tour.endDate).toISOString().split("T")[0]
                            : "",
                          startTime: tour.startTime || "08:00",
                          endTime: tour.endTime || "17:00",
                        });
                      }}
                      className="p-3 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl transition-all"
                      title="โคลนทัวร์"
                    >
                      <Copy className="w-5 h-5" />
                    </button>
                    <Link
                      href={`/admin/tours/edit/${tour.id}`}
                      className="p-3 text-slate-400 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-all"
                      title="แก้ไขข้อมูลหลัก"
                    >
                      <Pencil className="w-5 h-5" />
                    </Link>
                    <button
                      onClick={() => {
                        setModalState({
                          isOpen: true,
                          title: "ยืนยันการลบทัวร์",
                          description: `คุณต้องการลบทัวร์ "${tour.name}" ใช่หรือไม่? ข้อมูลจะถูกย้ายไปถังขยะและกู้คืนได้ภายหลัง`,
                          onConfirm: () => softDeleteMutation.mutate(tour.id),
                          type: "danger",
                          confirmText: "ยืนยันการลบ",
                          requireCode: true,
                          verificationCode: tour.name,
                        });
                      }}
                      disabled={softDeleteMutation.isPending}
                      className="p-3 text-slate-400 hover:bg-rose-50 hover:text-rose-600 rounded-xl transition-all disabled:opacity-50"
                      title="ลบ"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* ── Expanded: Schedule List ──────────────── */}
                <AnimatePresence>
                  {expandedTour === tour.id && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-8 pb-10">
                        <div className="bg-slate-50/50 backdrop-blur-xl rounded-[3rem] p-8 border border-slate-100 shadow-inner">
                          <ScheduleManager tourId={tour.id} tourName={tour.name} />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ═══ Modal: เพิ่มรอบการเดินทาง ═══════════════════════ */}
      <AnimatePresence>
        {addScheduleFor && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setAddScheduleFor(null);
                resetScheduleForm();
              }}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden relative border border-white/20"
            >
              <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-600 flex items-center justify-center shadow-inner">
                      <Calendar className="w-6 h-6" />
                    </div>
                    เพิ่มรอบการเดินทาง
                  </h3>
                  <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-[0.2em] border-l-4 border-teal-500 pl-3">
                    {addScheduleFor.name}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setAddScheduleFor(null);
                    resetScheduleForm();
                  }}
                  className="w-10 h-10 flex items-center justify-center hover:bg-white rounded-full transition-all text-slate-300 hover:text-red-500 shadow-sm border border-transparent hover:border-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-8 space-y-6 max-h-[60vh] overflow-y-auto custom-scrollbar">
                <div
                  className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest inline-block ${addScheduleFor.type === "ONE_DAY" ? "bg-amber-50 text-amber-600 border border-amber-100" : "bg-blue-50 text-blue-600 border border-blue-100"}`}
                >
                  {addScheduleFor.type === "ONE_DAY"
                    ? "🌅 ทัวร์วันเดียว — เพิ่มรอบเวลา"
                    : "📦 แพ็คเกจ — เพิ่มช่วงวันเดินทาง"}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                      วันเริ่มต้น
                    </label>
                    <input
                      type="date"
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-slate-900 font-bold focus:bg-white focus:ring-4 focus:ring-teal-500/10 transition-all outline-none"
                      value={schedStartDate}
                      onChange={(e) => setSchedStartDate(e.target.value)}
                    />
                  </div>
                  {addScheduleFor.type === "PACKAGE" && (
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                        วันสิ้นสุด
                      </label>
                      <input
                        type="date"
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-slate-900 font-bold focus:bg-white focus:ring-4 focus:ring-teal-500/10 transition-all outline-none"
                        value={schedEndDate}
                        onChange={(e) => setSchedEndDate(e.target.value)}
                      />
                    </div>
                  )}
                </div>

                {addScheduleFor.type === "ONE_DAY" && (
                  <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                        ช่วงเวลา
                      </label>
                      <select
                        className="w-full bg-white border border-slate-100 rounded-2xl p-4 text-slate-900 font-bold focus:ring-4 focus:ring-teal-500/10 transition-all outline-none"
                        value={schedTimeSlotName}
                        onChange={(e) => {
                          const v = e.target.value;
                          setSchedTimeSlotName(v);
                          if (v === "รอบเช้า") {
                            setSchedStartTime("08:00");
                            setSchedEndTime("12:00");
                          } else if (v === "รอบบ่าย") {
                            setSchedStartTime("13:00");
                            setSchedEndTime("17:00");
                          } else {
                            setSchedStartTime("");
                            setSchedEndTime("");
                          }
                        }}
                      >
                        <option value="">— เลือกช่วงเวลา —</option>
                        <option value="รอบเช้า">
                          🌅 รอบเช้า (08:00 - 12:00)
                        </option>
                        <option value="รอบบ่าย">
                          🌇 รอบบ่าย (13:00 - 17:00)
                        </option>
                        <option value="กำหนดเอง">⏰ กำหนดเอง</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                          เวลาเริ่ม
                        </label>
                        <input
                          type="time"
                          className="w-full bg-white border border-slate-100 rounded-xl p-3 text-sm font-bold"
                          value={schedStartTime}
                          onChange={(e) => setSchedStartTime(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                          เวลาจบ
                        </label>
                        <input
                          type="time"
                          className="w-full bg-white border border-slate-100 rounded-xl p-3 text-sm font-bold"
                          value={schedEndTime}
                          onChange={(e) => setSchedEndTime(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                      จำนวนที่นั่ง
                    </label>
                    <input
                      type="number"
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-slate-900 font-bold focus:bg-white transition-all outline-none"
                      value={schedMaxSeats}
                      onChange={(e) => setSchedMaxSeats(Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                      ราคา (บาท)
                    </label>
                    <input
                      type="number"
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-slate-900 font-bold focus:bg-white transition-all outline-none"
                      value={schedPrice}
                      onChange={(e) => setSchedPrice(e.target.value)}
                      placeholder={String(addScheduleFor.price)}
                    />
                  </div>
                </div>
              </div>
              <div className="p-8 bg-slate-50 border-t border-slate-100 flex gap-4">
                <button
                  onClick={() => {
                    setAddScheduleFor(null);
                    resetScheduleForm();
                  }}
                  className="flex-1 py-4 bg-white border border-slate-200 text-slate-400 font-bold rounded-2xl hover:bg-slate-100 hover:text-slate-600 transition-all uppercase tracking-widest text-xs"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={() => handleAddSchedule(addScheduleFor)}
                  className="flex-[2] py-4 bg-teal-600 text-white font-black rounded-2xl hover:bg-teal-700 transition-all shadow-xl shadow-teal-600/20 active:scale-95 uppercase tracking-widest text-sm"
                >
                  ยืนยันการเพิ่มรอบ
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>


      {/* ═══ Modal: Mass Cancel ════════════════════════════════ */}
      <AnimatePresence>
        {selectedSchedule && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="bg-white rounded-[3rem] shadow-2xl w-full max-w-lg overflow-hidden relative border border-rose-100"
            >
              <div className="p-10 text-center space-y-6">
                <div className="w-24 h-24 bg-rose-50 rounded-[2rem] flex items-center justify-center mx-auto shadow-inner">
                  <AlertCircle className="w-12 h-12 text-rose-500" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-3xl font-black text-slate-900 tracking-tighter">
                    ยกเลิกรอบการเดินทาง
                  </h3>
                  <p className="text-slate-500 font-bold px-4">
                    คุณกำลังจะพยายามยกเลิกรอบทัวร์{" "}
                    <span className="text-slate-900">
                      {selectedSchedule.tourName}
                    </span>{" "}
                    วันที่{" "}
                    {new Date(selectedSchedule.startDate).toLocaleDateString(
                      "th-TH",
                    )}
                    <br />
                    <span className="text-rose-600 text-xs">
                      ระบบจะพยายามคืนเงินให้ลูกค้าทั้ง{" "}
                      {selectedSchedule.bookedSeats} ท่าน
                    </span>
                  </p>
                </div>

                <div className="bg-slate-50 p-6 rounded-3xl space-y-4">
                  <div className="text-left">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">
                      เหตุผลประกอบการยกเลิก
                    </label>
                    <input
                      className="w-full bg-white border border-slate-200 rounded-2xl p-4 text-slate-900 font-bold focus:ring-4 focus:ring-rose-500/10 transition-all outline-none"
                      placeholder="เช่น สภาพอากาศรุนแรง / ปัญหาเทคนิค"
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      disabled={cancelStatus !== null}
                    />
                  </div>

                  {cancelStatus !== null && (
                    <div className="animate-in fade-in zoom-in duration-300">
                      <div className="flex justify-between items-center mb-2 px-1">
                        <span className="text-xs font-black text-rose-600 uppercase tracking-widest">
                          {cancelStatus}
                        </span>
                        <span className="text-xs font-black text-slate-400">
                          {cancelProgress || 0}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${cancelProgress || 0}%` }}
                          className="bg-rose-500 h-full shadow-[0_0_10px_rgba(244,63,94,0.3)]"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => {
                      setSelectedSchedule(null);
                      setCancelReason("");
                      setCancelStatus(null);
                      setCancelProgress(null);
                    }}
                    disabled={
                      cancelStatus !== null && cancelStatus !== "completed"
                    }
                    className="flex-1 py-5 bg-white border-2 border-slate-100 text-slate-400 font-black rounded-[2rem] hover:bg-slate-50 hover:text-slate-600 transition-all uppercase tracking-widest text-xs disabled:opacity-50"
                  >
                    ปิดหน้าต่าง
                  </button>
                  {cancelStatus === null && (
                    <button
                      onClick={startMassCancel}
                      disabled={!cancelReason}
                      className="flex-[2] py-5 bg-rose-600 text-white font-black rounded-[2rem] hover:bg-rose-700 transition-all shadow-xl shadow-rose-600/20 active:scale-95 disabled:opacity-50 uppercase tracking-widest text-xs"
                    >
                      ยืนยันยกเลิกและคืนเงิน
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ═══ Modal: Clone & Edit ═══════════════════════════ */}
      <AnimatePresence>
        {cloneModalFor && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCloneModalFor(null)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden relative border border-slate-50"
            >
              <div className="p-8 bg-slate-50/50 border-b border-slate-50 flex justify-between items-center">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center shadow-inner">
                      <Copy className="w-6 h-6" />
                    </div>
                    โคลนทัวร์ใหม่
                  </h3>
                  <p className="text-xs font-black text-slate-400 mt-2 uppercase tracking-[0.2em] border-l-4 border-purple-500 pl-3">
                    ต้นฉบับ: {cloneModalFor.name}
                  </p>
                </div>
                <button
                  onClick={() => setCloneModalFor(null)}
                  className="w-10 h-10 flex items-center justify-center hover:bg-white rounded-full transition-all text-slate-300 hover:text-red-500 shadow-sm border border-transparent"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-8 space-y-6 max-h-[60vh] overflow-y-auto custom-scrollbar">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                      ชื่อทัวร์ใหม่
                    </label>
                    <input
                      type="text"
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-slate-900 font-bold focus:bg-white focus:ring-4 focus:ring-purple-500/10 transition-all outline-none"
                      value={cloneForm.name}
                      onChange={(e) =>
                        setCloneForm({ ...cloneForm, name: e.target.value })
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                        ราคา
                      </label>
                      <input
                        type="number"
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-slate-900 font-bold focus:bg-white transition-all outline-none"
                        value={cloneForm.price}
                        onChange={(e) =>
                          setCloneForm({ ...cloneForm, price: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                        หมวดหมู่
                      </label>
                      <select
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-slate-900 font-bold focus:bg-white transition-all outline-none appearance-none"
                        value={cloneForm.category}
                        onChange={(e) =>
                          setCloneForm({
                            ...cloneForm,
                            category: e.target.value,
                          })
                        }
                      >
                        <option value="CULTURE">วัฒนธรรม</option>
                        <option value="ADVENTURE">ผจญภัย</option>
                        <option value="NATURE">ธรรมชาติ</option>
                        <option value="FOOD">อาหาร</option>
                        <option value="RELAX">พักผ่อน</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* 🕒 Time & Date Settings */}
                <div className="bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100 space-y-4">
                  <h4 className="text-xs font-black text-purple-600 uppercase tracking-widest flex items-center gap-2 ml-1">
                    <Clock className="w-4 h-4" /> ตั้งค่าวันเวลาสำหรับทัวร์ใหม่
                  </h4>

                  {cloneModalFor.type === "PACKAGE" ? (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                          วันเริ่มทัวร์
                        </label>
                        <input
                          type="date"
                          className="w-full bg-white border border-slate-100 rounded-2xl p-4 text-slate-900 font-bold focus:ring-4 focus:ring-purple-500/10 transition-all outline-none"
                          value={cloneForm.startDate}
                          onChange={(e) =>
                            setCloneForm({
                              ...cloneForm,
                              startDate: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                          วันสิ้นสุด
                        </label>
                        <input
                          type="date"
                          className="w-full bg-white border border-slate-100 rounded-2xl p-4 text-slate-900 font-bold focus:ring-4 focus:ring-purple-500/10 transition-all outline-none"
                          value={cloneForm.endDate}
                          onChange={(e) =>
                            setCloneForm({
                              ...cloneForm,
                              endDate: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                          เวลาเริ่ม
                        </label>
                        <input
                          type="time"
                          className="w-full bg-white border border-slate-100 rounded-2xl p-4 text-slate-900 font-bold focus:ring-4 focus:ring-purple-500/10 transition-all outline-none"
                          value={cloneForm.startTime}
                          onChange={(e) =>
                            setCloneForm({
                              ...cloneForm,
                              startTime: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                          เวลากลับ
                        </label>
                        <input
                          type="time"
                          className="w-full bg-white border border-slate-100 rounded-2xl p-4 text-slate-900 font-bold focus:ring-4 focus:ring-purple-500/10 transition-all outline-none"
                          value={cloneForm.endTime}
                          onChange={(e) =>
                            setCloneForm({
                              ...cloneForm,
                              endTime: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="bg-purple-50 rounded-2xl p-5 border border-purple-100 flex gap-4">
                  <Sparkles className="w-5 h-5 text-purple-500 shrink-0" />
                  <p className="text-xs text-purple-700 font-black uppercase leading-relaxed tracking-wider">
                    ระบบจะคัดลอกข้อมูลรูปภาพ ไฮไลท์ และข้อมูลส่วนอื่นๆ <br />
                    จากทัวร์ต้นฉบับให้โดยอัตโนมัติ
                  </p>
                </div>
              </div>
              <div className="p-8 bg-slate-50 border-t border-slate-100 flex gap-4">
                <button
                  onClick={() => setCloneModalFor(null)}
                  className="flex-1 py-4 bg-white border border-slate-200 text-slate-400 font-bold rounded-2xl hover:bg-slate-100 hover:text-slate-600 transition-all uppercase tracking-widest text-xs"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={() =>
                    cloneWithDataMutation.mutate({
                      id: cloneModalFor.id,
                      payload: cloneForm,
                    })
                  }
                  disabled={cloneWithDataMutation.isPending}
                  className="flex-[2] py-4 bg-purple-600 text-white font-black rounded-2xl hover:bg-purple-700 transition-all shadow-xl shadow-purple-600/20 active:scale-95 disabled:opacity-50 uppercase tracking-widest text-xs flex items-center justify-center gap-2"
                >
                  {cloneWithDataMutation.isPending ? (
                    <Loader2 className="animate-spin w-4 h-4" />
                  ) : (
                    "ยืนยันการโคลนทัวร์"
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmationModal
        isOpen={modalState.isOpen}
        onClose={() => setModalState((prev: any) => ({ ...prev, isOpen: false }))}
        onConfirm={(reason?: string) => {
          modalState.onConfirm(reason);
        }}
        title={modalState.title}
        description={modalState.description}
        confirmText={modalState.confirmText}
        type={modalState.type}
        showInput={modalState.showInput}
        isRequired={modalState.isRequired}
        requireCode={modalState.requireCode}
        verificationCode={modalState.verificationCode}
      />
    </div>
  );
}
