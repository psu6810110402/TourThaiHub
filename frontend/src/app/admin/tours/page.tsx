"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/admin.api";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { PremiumSelect } from "@/components/ui/PremiumSelect";
import { PremiumDatePicker } from "@/components/ui/PremiumDatePicker";
import { PremiumTimePicker } from "@/components/ui/PremiumTimePicker";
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
    onConfirm: () => { },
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
  const [customerListFor, setCustomerListFor] = useState<any | null>(null);
  const [expandedTour, setExpandedTour] = useState<string | null>(null);
  const [tourSearch, setTourSearch] = useState("");
  const [editingAttendee, setEditingAttendee] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [expandedBooking, setExpandedBooking] = useState<string | null>(null);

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

  const createScheduleMutation = useMutation({
    mutationFn: (payload: any) => adminApi.createSchedule(payload),
    onSuccess: () => {
      toast.success("เพิ่มรอบการเดินทางสำเร็จ!");
      setAddScheduleFor(null);
      resetScheduleForm();
      // Force an immediate refetch to ensure UI is in sync
      queryClient.invalidateQueries({ queryKey: ["admin", "tours"] });
      queryClient.refetchQueries({ queryKey: ["admin", "tours"] });
    },
    onError: (err: any) =>
      toast.error(err.response?.data?.message || "ไม่สามารถเพิ่มรอบการเดินทางได้"),
  });

  const deleteScheduleMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteSchedule(id),
    onSuccess: () => {
      toast.success("ลบรอบการเดินทางเรียบร้อยแล้ว");
      queryClient.invalidateQueries({ queryKey: ["admin", "tours"] });
      queryClient.refetchQueries({ queryKey: ["admin", "tours"] });
    },
    onError: (err: any) =>
      toast.error(err.response?.data?.message || "ไม่สามารถลบรอบการเดินทางได้"),
  });

  const handleAddSchedule = (tour: any) => {
    if (!schedStartDate) return toast.error("กรุณาเลือกวันเริ่มต้น");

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

    createScheduleMutation.mutate(payload);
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

  const fetchCustomerList = async (sch: any, tourName: string) => {
    try {
      const response = await adminApi.getScheduleAttendees(sch.id);
      setCustomerListFor({
        ...sch,
        tourName,
        customers: response.data || [],
      });
    } catch (err: any) {
      toast.error(err.response?.data?.message || "ไม่สามารถดึงข้อมูลลูกค้าได้");
    }
  };

  const handleSaveAttendee = async (attendeeId: string) => {
    try {
      await adminApi.updateAttendee(attendeeId, editForm);
      toast.success("บันทึกข้อมูลสำเร็จ");
      setEditingAttendee(null);
      // Refresh the list
      if (customerListFor) {
        fetchCustomerList(customerListFor, customerListFor.tourName);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "ไม่สามารถบันทึกข้อมูลได้");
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
          className="flex items-center gap-3 px-8 py-5 bg-emerald-500 hover:bg-teal-500 text-white font-black text-sm uppercase tracking-[0.2em] rounded-2xl transition-all shadow-xl shadow-emerald-500/20 active:scale-95 group"
        >
          <Plus className="w-6 h-6 group-hover:rotate-90 transition-transform" />
          เพิ่มทัวร์ใหม่
        </Link>
      </div>

      {/* Premium Search Filter Container */}
      <div className="bg-white p-6 rounded-[2rem] shadow-[0_2px_40px_rgba(0,0,0,0.02)] border border-slate-100 flex flex-col md:flex-row gap-4 items-center z-20 relative">
        <div className="relative flex-1 w-full min-w-[250px] group">
          <Search className="w-5 h-5 absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-500 transition-colors" />
          <input
            type="text"
            placeholder="ค้นหาชื่อทัวร์ หรือสถานที่..."
            className="w-full pl-14 pr-4 py-3.5 rounded-2xl bg-slate-50/50 border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.01)] focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-500/5 focus:border-teal-500/30 text-sm font-bold text-slate-700 transition-all placeholder:font-medium placeholder:text-slate-400"
            value={tourSearch}
            onChange={(e) => setTourSearch(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap lg:flex-nowrap gap-4 w-full md:w-auto">
          <PremiumSelect
            value={selectedCategory}
            onChange={setSelectedCategory}
            options={[
              { label: "หมวดหมู่ทั้งหมด", value: "ทั้งหมด" },
              ...CATEGORIES.map(cat => ({ label: cat.label, value: cat.value })),
            ]}
          />

          <PremiumSelect
            value={selectedSort}
            onChange={setSelectedSort}
            options={[
              { label: "เรียงตาม: ใหม่ที่สุด", value: "newest" },
              { label: "ราคา: ต่ำ - สูง", value: "price_asc" },
              { label: "ราคา: สูง - ต่ำ", value: "price_desc" },
            ]}
          />

          <div className="flex items-center gap-3 px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl">
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={showInactive}
                onChange={(e) => setShowInactive(e.target.checked)}
              />
              <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-teal-500"></div>
              <span className="ml-3 text-xs font-bold text-slate-600">แสดงทัวร์ที่ปิดไว้</span>
            </label>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-[0_4px_40px_rgba(0,0,0,0.03)] border border-slate-100 overflow-hidden min-h-[400px]">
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
            { }
            {tours?.data?.map((tour: any) => (
              <div
                key={tour.id}
                className="hover:bg-slate-50/30 transition-colors"
              >
                {/* ── Tour Header Row ───────────────────────── */}
                <div className="flex items-center justify-between px-8 py-6">
                  <div className="flex items-center gap-6 flex-1 min-w-0">
                    <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-xl shadow-inner border border-slate-100 shrink-0 overflow-hidden relative group/img">
                      {tour.images && tour.images.length > 0 ? (
                        <img 
                          src={tour.images[0]} 
                          alt={tour.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-110"
                        />
                      ) : (
                        <span className="opacity-40">
                          {tour.category === "SEA" ? "🌊" : tour.category === "MOUNTAIN" ? "⛰️" : "🏛️"}
                        </span>
                      )}
                      <div className="absolute inset-0 ring-1 ring-inset ring-black/5 rounded-2xl pointer-events-none" />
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
                    {/* Status Toggle (Merged from main with premium style) */}
                    <button
                      onClick={() => toggleStatusMutation.mutate({ 
                        id: tour.id, 
                        isActive: !tour.isActive 
                      })}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all border ${
                        tour.isActive 
                          ? 'bg-emerald-50 border-emerald-100 text-emerald-600 shadow-sm' 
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

                    <div className="flex items-center gap-2">
                       {/* Action buttons from feat/admin-ux-rebuild */}
                      <button
                        onClick={() =>
                          setExpandedTour(
                            expandedTour === tour.id ? null : tour.id,
                          )
                        }
                        className={`w-10 h-10 flex items-center justify-center rounded-full transition-all ${expandedTour === tour.id ? 'bg-emerald-50 text-emerald-600 shadow-sm' : 'bg-gray-50 text-gray-500 hover:bg-emerald-50 hover:text-emerald-600'}`}
                        title={expandedTour === tour.id ? "ย่อ" : "ขยาย"}
                      >
                        {expandedTour === tour.id ? (
                          <ChevronUp className="w-5 h-5" />
                        ) : (
                          <ChevronDown className="w-5 h-5" />
                        )}
                      </button>
                      <div className="w-px h-6 bg-gray-200 mx-1" />
                      <button
                        onClick={() => {
                          setAddScheduleFor(tour);
                          setSchedPrice(String(tour.price));
                        }}
                        className="w-10 h-10 flex items-center justify-center bg-gray-50 text-gray-500 hover:bg-emerald-50 hover:text-emerald-600 rounded-full transition-all"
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
                        className="w-10 h-10 flex items-center justify-center bg-gray-50 text-gray-500 hover:bg-indigo-50 hover:text-indigo-600 rounded-full transition-all"
                        title="โคลนทัวร์"
                      >
                        <Copy className="w-5 h-5" />
                      </button>
                      <Link
                        href={`/admin/tours/edit/${tour.id}`}
                        className="w-10 h-10 flex items-center justify-center bg-gray-50 text-gray-500 hover:bg-blue-50 hover:text-blue-600 rounded-full transition-all"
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
                        className="w-10 h-10 flex items-center justify-center bg-gray-50 text-gray-500 hover:bg-rose-50 hover:text-rose-600 rounded-full transition-all disabled:opacity-50"
                        title="ลบ"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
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

                      {tour.schedules?.length > 0 ? (
                        <div className="px-8 pb-8 space-y-3">
                        {tour.schedules.map((sch: any) => (
                          <div
                            key={sch.id}
                            className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300"
                          >
                            <div className="flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-medium text-slate-800">
                                  {new Date(sch.startDate).toLocaleDateString(
                                    "th-TH",
                                    {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    },
                                  )}
                                </span>
                                {sch.endDate && (
                                  <span className="text-slate-400">
                                    →{" "}
                                    {new Date(sch.endDate).toLocaleDateString(
                                      "th-TH",
                                      {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                      },
                                    )}
                                  </span>
                                )}
                                {sch.timeSlotName && (
                                  <span className="px-2 py-0.5 text-xs bg-amber-50 text-amber-700 rounded-full font-medium border border-amber-200">
                                    {sch.timeSlotName}
                                  </span>
                                )}
                                {sch.startTime && (
                                  <span className="flex items-center gap-1 text-xs text-slate-500">
                                    <Clock className="w-3 h-3" />
                                    {sch.startTime}
                                    {sch.endTime ? ` - ${sch.endTime}` : ""}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 mt-1 flex items-center gap-2 flex-wrap">
                                <span>
                                  จองแล้ว {sch.bookedSeats}/{sch.maxSeats}{" "}
                                  ที่นั่ง
                                </span>
                                <span className="text-slate-400">•</span>
                                <span
                                  className={`font-bold ${sch.maxSeats - sch.bookedSeats <= 3 && sch.maxSeats - sch.bookedSeats > 0 ? "text-amber-600" : sch.maxSeats - sch.bookedSeats <= 0 ? "text-red-500" : "text-green-600"}`}
                                >
                                  เหลือ{" "}
                                  {Math.max(sch.maxSeats - sch.bookedSeats, 0)}{" "}
                                  ที่นั่ง
                                </span>
                                {sch.maxSeats - sch.bookedSeats <= 3 &&
                                  sch.maxSeats - sch.bookedSeats > 0 && (
                                    <span className="px-1.5 py-0.5 text-xs font-black bg-amber-100 text-amber-700 rounded-full border border-amber-200 animate-pulse">
                                      ⚠ ใกล้เต็ม
                                    </span>
                                  )}
                                {sch.maxSeats - sch.bookedSeats <= 0 && (
                                  <span className="px-1.5 py-0.5 text-xs font-black bg-red-100 text-red-600 rounded-full border border-red-200">
                                    🔴 เต็มแล้ว
                                  </span>
                                )}
                                {sch.price && (
                                  <>
                                    <span className="text-slate-400">•</span>{" "}
                                    <span>
                                      ฿{Number(sch.price).toLocaleString()}
                                    </span>
                                  </>
                                )}
                              </p>
                            </div>

                            <div className="flex items-center gap-1">
                              {sch.status === "CANCELLED" ? (
                                <span className="text-xs font-black tracking-widest text-red-600 bg-red-50 px-2 py-0.5 rounded-full uppercase">
                                  ยกเลิกแล้ว
                                </span>
                              ) : (
                                <>
                                  <button
                                    onClick={() =>
                                      fetchCustomerList(sch, tour.name)
                                    }
                                    className="p-1.5 text-slate-400 hover:text-blue-600 transition-colors"
                                    title="ดูรายชื่อลูกค้า"
                                  >
                                    <Users className="w-4 h-4" />
                                  </button>
                                  {sch.bookedSeats > 0 ? (
                                    <button
                                      onClick={() =>
                                        setSelectedSchedule({
                                          ...sch,
                                          tourName: tour.name,
                                        })
                                      }
                                      className="p-1.5 text-slate-400 hover:text-red-600 transition-colors"
                                      title="ยกเลิกรอบ"
                                    >
                                      <CalendarX2 className="w-4 h-4" />
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => {
                                        setModalState({
                                          isOpen: true,
                                          title: "ยืนยันการลบรอบ",
                                          description: `คุณต้องการลบรอบการเดินทางวันที่ ${new Date(sch.startDate).toLocaleDateString("th-TH")} ใช่หรือไม่?`,
                                          onConfirm: () =>
                                            deleteScheduleMutation.mutate(
                                              sch.id,
                                            ),
                                          type: "danger",
                                          confirmText: "ลบเลย",
                                        });
                                      }}
                                      className="p-1.5 text-slate-400 hover:text-red-600 transition-colors"
                                      title="ลบรอบ (ไม่มีคนจอง)"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        ))}
                        </div>
                      ) : (
                        <p className="text-sm text-slate-400 italic text-center py-10">
                          ยังไม่มีรอบ — คลิกปุ่ม{" "}
                          <Calendar className="w-4 h-4 inline" /> ด้านบนเพื่อเพิ่มรอบใหม่
                        </p>
                      )}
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
                    <PremiumDatePicker
                      label="วันเริ่มต้น"
                      placeholder="เลือกวันเริ่มต้น"
                      value={schedStartDate}
                      onChange={setSchedStartDate}
                      className="w-full text-slate-900 font-bold focus:bg-white focus:ring-4 focus:ring-teal-500/10 transition-all outline-none"
                    />
                  </div>
                  {addScheduleFor.type === "PACKAGE" && (
                    <div className="space-y-2">
                      <PremiumDatePicker
                        label="วันสิ้นสุด"
                        placeholder="เลือกวันสิ้นสุด"
                        value={schedEndDate}
                        onChange={setSchedEndDate}
                        className="w-full text-slate-900 font-bold focus:bg-white focus:ring-4 focus:ring-teal-500/10 transition-all outline-none"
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
                        <PremiumTimePicker
                          label="เวลาเริ่ม"
                          value={schedStartTime}
                          onChange={setSchedStartTime}
                        />
                      </div>
                      <div className="space-y-2">
                        <PremiumTimePicker
                          label="เวลาสิ้นสุด"
                          value={schedEndTime}
                          onChange={setSchedEndTime}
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
                  disabled={createScheduleMutation.isPending}
                  className="flex-[2] py-4 bg-teal-600 text-white font-black rounded-2xl hover:bg-teal-700 transition-all shadow-xl shadow-teal-600/20 active:scale-95 uppercase tracking-widest text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {createScheduleMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      กำลังบันทึก...
                    </>
                  ) : (
                    "ยืนยันการเพิ่มรอบ"
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ═══ Modal: ดูรายชื่อลูกค้า + แก้ไขข้อมูล ═══════════════ */}
      <AnimatePresence>
        {customerListFor && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setCustomerListFor(null);
                setEditingAttendee(null);
              }}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden relative flex flex-col max-h-[85vh]"
            >
              <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center shadow-inner">
                      <Users className="w-6 h-6" />
                    </div>
                    รายชื่อลูกค้า & ผู้เดินทาง
                  </h3>
                  <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-[0.2em] border-l-4 border-blue-500 pl-3 line-clamp-1">
                    {customerListFor.tourName}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setCustomerListFor(null);
                    setEditingAttendee(null);
                  }}
                  className="w-10 h-10 flex items-center justify-center hover:bg-white rounded-full transition-all text-slate-300 hover:text-red-500 shadow-sm border border-transparent"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto flex-1 custom-scrollbar space-y-3">
                {customerListFor.customers?.length > 0 ? (
                  customerListFor.customers.map((booking: any, idx: number) => (
                    <div
                      key={booking.id || idx}
                      className="bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden"
                    >
                      {/* Booking Header (clickable to expand) */}
                      <button
                        onClick={() =>
                          setExpandedBooking(
                            expandedBooking === booking.id ? null : booking.id,
                          )
                        }
                        className="w-full flex items-center justify-between p-4 hover:bg-slate-100/50 transition-colors text-left"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-black text-sm flex-shrink-0">
                            {booking.totalPeople}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-800 truncate">
                              {booking.contactName}
                            </p>
                            <p className="text-xs text-slate-400">
                              {booking.contactEmail} · {booking.contactPhone}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="text-xs font-bold text-blue-600">
                            ฿{Number(booking.netPrice).toLocaleString()}
                          </span>
                          <span
                            className={`px-2 py-0.5 text-xs font-black rounded-full ${booking.paymentStatus === "PAID" ? "bg-emerald-100 text-emerald-700" : booking.status === "CANCELLED" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700"}`}
                          >
                            {booking.paymentStatus === "PAID"
                              ? "ชำระแล้ว"
                              : booking.status === "CANCELLED"
                                ? "ยกเลิก"
                                : "รอชำระ"}
                          </span>
                          <ChevronRight
                            className={`w-4 h-4 text-slate-400 transition-transform ${expandedBooking === booking.id ? "rotate-90" : ""}`}
                          />
                        </div>
                      </button>

                      {/* Expanded: Individual Attendees */}
                      {expandedBooking === booking.id && (
                        <div className="border-t border-slate-100 bg-white p-4 space-y-3">
                          {booking.attendees?.length > 0 ? (
                            booking.attendees.map(
                              (att: any, attIdx: number) => (
                                <div
                                  key={att.id}
                                  className="bg-slate-50 rounded-xl p-4 border border-slate-100"
                                >
                                  {editingAttendee === att.id ? (
                                    /* ── Edit Mode ── */
                                    <div className="space-y-3">
                                      <div className="grid grid-cols-2 gap-3">
                                        <div>
                                          <label className="text-xs font-black text-slate-400 uppercase tracking-widest">
                                            ชื่อ
                                          </label>
                                          <input
                                            className="w-full bg-white border border-slate-200 rounded-lg p-2 text-sm font-bold mt-1"
                                            value={editForm.firstName || ""}
                                            onChange={(e) =>
                                              setEditForm({
                                                ...editForm,
                                                firstName: e.target.value,
                                              })
                                            }
                                          />
                                        </div>
                                        <div>
                                          <label className="text-xs font-black text-slate-400 uppercase tracking-widest">
                                            นามสกุล
                                          </label>
                                          <input
                                            className="w-full bg-white border border-slate-200 rounded-lg p-2 text-sm font-bold mt-1"
                                            value={editForm.lastName || ""}
                                            onChange={(e) =>
                                              setEditForm({
                                                ...editForm,
                                                lastName: e.target.value,
                                              })
                                            }
                                          />
                                        </div>
                                      </div>
                                      <div className="grid grid-cols-2 gap-3">
                                        <div>
                                          <label className="text-xs font-black text-slate-400 uppercase tracking-widest">
                                            เพศ
                                          </label>
                                          <select
                                            className="w-full bg-white border border-slate-200 rounded-lg p-2 text-sm font-bold mt-1"
                                            value={editForm.gender || ""}
                                            onChange={(e) =>
                                              setEditForm({
                                                ...editForm,
                                                gender: e.target.value,
                                              })
                                            }
                                          >
                                            <option value="MALE">ชาย</option>
                                            <option value="FEMALE">หญิง</option>
                                            <option value="OTHER">อื่นๆ</option>
                                          </select>
                                        </div>
                                        <div>
                                          <label className="text-xs font-black text-slate-400 uppercase tracking-widest">
                                            วันเกิด
                                          </label>
                                          <input
                                            type="date"
                                            className="w-full bg-white border border-slate-200 rounded-lg p-2 text-sm font-bold mt-1"
                                            value={editForm.dateOfBirth || ""}
                                            onChange={(e) =>
                                              setEditForm({
                                                ...editForm,
                                                dateOfBirth: e.target.value,
                                              })
                                            }
                                          />
                                        </div>
                                      </div>
                                      <div className="flex gap-2">
                                        <button
                                          onClick={() =>
                                            handleSaveAttendee(att.id)
                                          }
                                          className="flex items-center gap-1 px-3 py-1.5 bg-teal-600 text-white text-xs font-bold rounded-lg hover:bg-teal-700 transition"
                                        >
                                          <Save className="w-3 h-3" /> บันทึก
                                        </button>
                                        <button
                                          onClick={() =>
                                            setEditingAttendee(null)
                                          }
                                          className="px-3 py-1.5 bg-slate-200 text-slate-600 text-xs font-bold rounded-lg hover:bg-slate-300 transition"
                                        >
                                          ยกเลิก
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    /* ── View Mode ── */
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center gap-3">
                                        <div
                                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black ${att.gender === "MALE"
                                            ? "bg-blue-100 text-blue-600"
                                            : att.gender === "FEMALE"
                                              ? "bg-pink-100 text-pink-600"
                                              : "bg-gray-100 text-gray-600"
                                            }`}
                                        >
                                          {attIdx + 1}
                                        </div>
                                        <div>
                                          <p className="font-bold text-slate-800 text-sm">
                                            {att.firstName} {att.lastName}
                                          </p>
                                          <div className="flex items-center gap-2 mt-0.5">
                                            <span className="text-xs font-bold text-slate-400">
                                              {att.gender === "MALE"
                                                ? "ชาย"
                                                : att.gender === "FEMALE"
                                                  ? "หญิง"
                                                  : "อื่นๆ"}
                                            </span>
                                            {att.allergy && (
                                              <span className="flex items-center gap-0.5 text-xs font-bold text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded-full border border-orange-200">
                                                <AlertTriangle className="w-2.5 h-2.5" />
                                                {att.allergy.name}
                                              </span>
                                            )}
                                            {att.dateOfBirth && (
                                              <span className="text-xs text-slate-400">
                                                🎂{" "}
                                                {new Date(
                                                  att.dateOfBirth,
                                                ).toLocaleDateString("th-TH")}
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                      <button
                                        onClick={() => {
                                          setEditingAttendee(att.id);
                                          setEditForm({
                                            firstName: att.firstName,
                                            lastName: att.lastName,
                                            gender: att.gender,
                                            dateOfBirth: att.dateOfBirth
                                              ? new Date(att.dateOfBirth)
                                                .toISOString()
                                                .split("T")[0]
                                              : "",
                                            allergyId: att.allergy?.id || null,
                                          });
                                        }}
                                        className="p-1.5 text-slate-400 hover:text-blue-600 transition"
                                        title="แก้ไข"
                                      >
                                        <Pencil className="w-4 h-4" />
                                      </button>
                                    </div>
                                  )}
                                </div>
                              ),
                            )
                          ) : (
                            <p className="text-xs text-slate-400 text-center py-3 italic">
                              ยังไม่มีข้อมูลผู้เดินทาง
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Users className="text-slate-200" />
                    </div>
                    <p className="text-sm font-bold text-slate-400 italic">
                      ยังไม่มีลูกค้าจองรอบนี้
                    </p>
                  </div>
                )}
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
                        <PremiumDatePicker
                          label="วันเริ่มทัวร์"
                          value={cloneForm.startDate}
                          onChange={(val) => setCloneForm({ ...cloneForm, startDate: val })}
                        />
                      </div>
                      <div className="space-y-2">
                        <PremiumDatePicker
                          label="วันสิ้นสุด"
                          value={cloneForm.endDate}
                          onChange={(val) => setCloneForm({ ...cloneForm, endDate: val })}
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
