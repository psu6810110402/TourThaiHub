"use client";

import { useState, useEffect, Suspense } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/admin.api";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { PremiumSelect } from "@/components/ui/PremiumSelect";
import {
  Loader2,
  Plus,
  AlertCircle,
  Trash2,
  Pencil,
  Copy,
  Users,
  Calendar,
  X,
  ChevronDown,
  ChevronUp,
  Search,
  ChevronRight,
  AlertTriangle,
  Save,
} from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { CATEGORIES } from "@/lib/thai-provinces";
import ScheduleManager from "@/components/features/admin/ScheduleManager";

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

function AdminToursContent() {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get("search");

  const [expandedTour, setExpandedTour] = useState<string | null>(null);
  const [tourSearch, setTourSearch] = useState("");
  const [debouncedTourSearch, setDebouncedTourSearch] = useState("");

  // Filter state
  const [selectedType, setSelectedType] = useState<string>("");
  const [selectedSort, setSelectedSort] = useState<string>("newest");
  const [showInactive, setShowInactive] = useState<boolean>(true);

  // Modal states
  const [customerListFor, setCustomerListFor] = useState<any | null>(null);
  const [editingAttendee, setEditingAttendee] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [expandedBooking, setExpandedBooking] = useState<string | null>(null);
  const [cloneModalFor, setCloneModalFor] = useState<any | null>(null);
  const [cloneForm, setCloneForm] = useState<any>({});

  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    onConfirm: (reason?: string) => void;
    type: "success" | "danger" | "warning" | "info";
    confirmText?: string;
    requireCode?: boolean;
    verificationCode?: string;
  }>({
    isOpen: false,
    title: "",
    description: "",
    onConfirm: () => { },
    type: "info",
  });

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedTourSearch(tourSearch);
    }, 400);
    return () => clearTimeout(handler);
  }, [tourSearch]);

  useEffect(() => {
    if (urlSearch) setTourSearch(urlSearch);
  }, [urlSearch]);

  const { data: tours, isLoading } = useQuery({
    queryKey: ["admin", "tours", debouncedTourSearch, selectedType, selectedSort, showInactive],
    queryFn: () =>
      adminApi.getTours({
        search: debouncedTourSearch || undefined,
        type: selectedType || undefined,
        sortBy: selectedSort,
        all: showInactive,
      }),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      adminApi.updateTour(id, { isActive }),
    onSuccess: () => {
      toast.success("อัปเดตสถานะสำเร็จ");
      queryClient.invalidateQueries({ queryKey: ["admin", "tours"] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "อัปเดตสถานะไม่สำเร็จ");
    },
  });

  const [selectedSchedule, setSelectedSchedule] = useState<any>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelStatus, setCancelStatus] = useState<string | null>(null);
  const [cancelProgress, setCancelProgress] = useState<number | null>(null);
  const softDeleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.softDeleteTour(id),
    onSuccess: () => {
      toast.success("ลบข้อมูลทัวร์เรียบร้อยแล้ว");
      queryClient.invalidateQueries({ queryKey: ["admin", "tours"] });
      setModalState(prev => ({ ...prev, isOpen: false }));
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "ไม่สามารถลบข้อมูลทัวร์ได้");
      setModalState(prev => ({ ...prev, isOpen: false }));
    },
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
      queryClient.refetchQueries({ queryKey: ["admin", "tours"] });
    },
    onError: (err: any) =>
      toast.error(err.response?.data?.message || "ไม่สามารถลบรอบการเดินทางได้"),
  });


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
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="space-y-8 pb-20"
    >
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight">
            จัดการทัวร์
          </h1>
          <p className="text-slate-500 mt-1 font-medium italic text-[10px] md:text-sm">
            "บริหารจัดการแพ็คเกจและรอบการเดินทางทั้งหมด"
          </p>
        </div>
        <Link
          href="/admin/tours/create"
          className="flex items-center gap-2 md:gap-3 px-5 md:px-8 py-3 md:py-4 bg-emerald-500 hover:bg-teal-500 text-white font-bold text-xs md:text-sm uppercase tracking-wider rounded-xl md:rounded-2xl transition-all shadow-xl shadow-emerald-500/20 active:scale-95 group"
        >
          <Plus className="w-4 h-4 md:w-5 md:h-5 group-hover:rotate-90 transition-transform" />
          เพิ่มทัวร์ใหม่
        </Link>
      </motion.div>

      <motion.div variants={itemVariants} className="bg-white p-3 md:p-6 rounded-2xl md:rounded-[2rem] shadow-[0_2px_40px_rgba(0,0,0,0.02)] border border-slate-100 flex flex-col md:flex-row gap-3 md:gap-4 items-center z-20 relative">
        <div className="relative flex-1 w-full group">
          <Search className="w-4 h-4 md:w-5 md:h-5 absolute left-4 md:left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-500 transition-colors" />
          <input
            type="text"
            placeholder="ค้นหาชื่อ หรือสถานที่..."
            className="w-full pl-11 md:pl-14 pr-4 py-2.5 md:py-3.5 rounded-xl md:rounded-2xl bg-slate-50/50 border border-slate-100 focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-500/5 text-[11px] md:text-sm font-bold text-slate-700 transition-all placeholder:text-slate-400"
            value={tourSearch}
            onChange={(e) => setTourSearch(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 md:flex md:flex-row gap-2 md:gap-4 w-full md:w-auto">
          <PremiumSelect
            value={selectedType}
            onChange={setSelectedType}
            placeholder="ประเภท"
            options={[
              { label: "🌅 วันเดียว", value: "ONE_DAY" },
              { label: "📦 แพ็คเกจ", value: "PACKAGE" },
              { label: "💎 พรีเมียม", value: "PREMIUM" },
            ]}
          />
          <PremiumSelect
            value={selectedSort}
            onChange={setSelectedSort}
            placeholder="เรียง"
            options={[
              { label: "🆕 ใหม่ที่สุด", value: "newest" },
              { label: "💰 ราคา ⬇️", value: "price_asc" },
              { label: "💎 ราคา ⬆️", value: "price_desc" },
            ]}
          />
          <div className="col-span-2 md:col-auto flex items-center gap-3 px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl md:rounded-2xl">
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={showInactive}
                onChange={(e) => setShowInactive(e.target.checked)}
              />
              <div className="w-8 h-4 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-teal-500"></div>
              <span className="ml-3 text-[9px] font-bold text-slate-500 uppercase tracking-wider">แสดงที่ปิด</span>
            </label>
          </div>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="space-y-6">
        {isLoading ? (
          <div className="bg-white rounded-[2.5rem] p-20 text-center border border-slate-100 shadow-sm">
            <Loader2 className="w-12 h-12 animate-spin mx-auto text-teal-500 opacity-20" />
            <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mt-4">กำลังดึงข้อมูลทัวร์...</p>
          </div>
        ) : tours?.data?.length === 0 ? (
          <div className="bg-white rounded-[2.5rem] p-20 text-center border border-slate-100 shadow-sm">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="w-10 h-10 text-slate-200" />
            </div>
            <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">ไม่พบข้อมูลทัวร์ที่ค้นหา</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {tours?.data?.map((tour: any) => (
              <div
                key={tour.id}
                className="bg-white rounded-2xl md:rounded-[2.5rem] shadow-[0_4px_30px_rgba(0,0,0,0.03)] border border-slate-100 overflow-hidden group hover:border-teal-100 transition-all duration-500"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between p-4 md:px-8 py-5 md:py-6 gap-3 md:gap-6">
                  <div className="flex items-center gap-3.5 md:gap-6 flex-1 min-w-0">
                    <div className="w-12 h-12 md:w-16 md:h-16 bg-slate-50 rounded-lg md:rounded-2xl flex items-center justify-center shadow-inner border border-slate-100 shrink-0 overflow-hidden relative group/img">
                      {tour.images && tour.images.length > 0 ? (
                        <img
                          src={tour.images[0]}
                          alt={tour.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-110"
                        />
                      ) : (
                        <div className="text-xl md:text-2xl opacity-20">🏝️</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <h3 className="font-bold text-slate-900 text-sm md:text-lg truncate tracking-tight">
                          {tour.name}
                        </h3>
                        <span className={`shrink-0 px-1.5 py-0.5 text-[7px] md:text-[10px] font-black uppercase rounded md:rounded-md ${tour.isActive ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-rose-50 text-rose-600 border border-rose-100"}`}>
                          {tour.isActive ? "ON" : "OFF"}
                        </span>
                      </div>
                      <div className="text-[9px] md:text-sm text-slate-400 font-bold uppercase tracking-wider flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="text-teal-600">฿{Number(tour.price).toLocaleString()}</span>
                        <span className="hidden xs:block w-0.5 h-0.5 rounded-full bg-slate-200" />
                        <span className="truncate max-w-[100px] md:max-w-none">{tour.location}</span>
                        <span className="hidden xs:block w-0.5 h-0.5 rounded-full bg-slate-200" />
                        <span>{tour.duration}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-1.5 md:gap-2 mt-1 md:mt-0">
                    <button
                      onClick={() => toggleStatusMutation.mutate({ id: tour.id, isActive: !tour.isActive })}
                      className={`w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-full transition-all border ${tour.isActive ? 'bg-emerald-50 border-emerald-100 text-emerald-600 shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-400'}`}
                      title={tour.isActive ? "ปิด" : "เปิด"}
                    >
                      <div className={`w-1.5 h-1.5 md:w-2 md:h-2 rounded-full ${tour.isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                    </button>

                    <div className="hidden md:block w-px h-6 bg-slate-100 mx-1" />

                    <div className="flex items-center gap-1 md:gap-2">
                       {/* 1. Expand/Collapse Control */}
                      <button
                        onClick={() => setExpandedTour(expandedTour === tour.id ? null : tour.id)}
                        className={`w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-full transition-all ${expandedTour === tour.id ? 'bg-slate-900 text-white shadow-lg' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                        title={expandedTour === tour.id ? "ยอ" : "ขยาย"}
                      >
                        {expandedTour === tour.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>

                      <div className="hidden md:block w-px h-6 bg-slate-100 mx-1" />

                      {/* 2. Schedule Management (Quick Access) */}
                      <button
                        onClick={() => setExpandedTour(expandedTour === tour.id ? null : tour.id)}
                        className={`w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-full transition-all ${expandedTour === tour.id ? 'bg-emerald-50 text-emerald-600 shadow-sm' : 'bg-slate-50 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600'}`}
                        title="จัดการรอบ"
                      >
                        <Calendar size={14} />
                      </button>

                      {/* 3. Clone Tour with full data mapping */}
                      <button
                        onClick={() => {
                          setCloneModalFor(tour);
                          setCloneForm({
                            name: `${tour.name} (คัดลอก)`,
                            price: String(tour.price),
                            category: tour.category || "",
                            location: tour.location || "",
                            type: tour.type,
                            startDate: tour.startDate ? new Date(tour.startDate).toISOString().split("T")[0] : "",
                            endDate: tour.endDate ? new Date(tour.endDate).toISOString().split("T")[0] : "",
                            startTime: tour.startTime || "08:00",
                            endTime: tour.endTime || "17:00",
                          });
                        }}
                        className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center bg-slate-50 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 rounded-full transition-all"
                        title="โคลนทัวร์"
                      >
                        <Copy size={13} />
                      </button>

                      {/* 4. Edit Base Data */}
                      <Link
                        href={`/admin/tours/edit/${tour.id}`}
                        className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center bg-slate-50 text-slate-400 hover:bg-blue-50 hover:text-blue-600 rounded-full transition-all"
                        title="แก้ไขข้อมูลหลัก"
                      >
                        <Pencil size={13} />
                      </Link>

                      {/* 5. Delete with verification */}
                      <button
                        onClick={() => setModalState({
                          isOpen: true,
                          title: "ยืนยันการลบทัวร์",
                          description: `คุณต้องการลบทัวร์ "${tour.name}" ใช่หรือไม่? ข้อมูลจะถูกย้ายไปถังขยะและกู้คืนได้ภายหลัง`,
                          onConfirm: () => softDeleteMutation.mutate(tour.id),
                          type: "danger",
                          confirmText: "ยืนยันการลบ",
                          requireCode: true,
                          verificationCode: tour.name,
                        })}
                        disabled={softDeleteMutation.isPending}
                        className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center bg-slate-50 text-slate-400 hover:bg-rose-50 hover:text-rose-600 rounded-full transition-all disabled:opacity-50"
                        title="ลบ"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>

                <AnimatePresence>
                  {expandedTour === tour.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden bg-slate-50/30"
                    >
                      <div className="px-8 pb-10">
                        <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm mt-4">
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
      </motion.div>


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
                      <div className="h-3 bg-slate-200 rounded-full overflow-hidden shadow-inner w-full border border-slate-200/50">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${cancelProgress}%` }}
                          className="h-full bg-gradient-to-r from-rose-400 to-rose-600 rounded-full shadow-[0_0_12px_rgba(244,63,94,0.4)]"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex justify-center gap-3 pt-6">
                  {cancelStatus === null ? (
                    <>
                      <button
                        onClick={() => setSelectedSchedule(null)}
                        className="px-8 py-3.5 rounded-2xl font-black text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all"
                      >
                        ยกเลิก
                      </button>
                      <button
                        onClick={startMassCancel}
                        disabled={!cancelReason.trim()}
                        className="px-8 py-3.5 rounded-2xl font-black bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/30 transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100 flex items-center gap-2"
                      >
                        <Trash2 className="w-5 h-5" />
                        ยืนยันและคืนเงิน
                      </button>
                    </>
                  ) : cancelStatus === "completed" ? (
                    <button
                      onClick={() => {
                        setSelectedSchedule(null);
                        setCancelProgress(null);
                        setCancelStatus(null);
                        setCancelReason("");
                        queryClient.invalidateQueries({ queryKey: ["admin", "tours"] });
                      }}
                      className="w-full px-8 py-4 rounded-2xl font-black bg-slate-900 hover:bg-black text-white shadow-xl shadow-slate-900/20 transition-all active:scale-95 flex justify-center items-center gap-2"
                    >
                      ปิดหน้าต่าง
                    </button>
                  ) : null}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmationModal
        isOpen={modalState.isOpen}
        onClose={() => setModalState(prev => ({ ...prev, isOpen: false }))}
        onConfirm={modalState.onConfirm}
        title={modalState.title}
        description={modalState.description}
        confirmText={modalState.confirmText}
        type={modalState.type}
        requireCode={modalState.requireCode}
        verificationCode={modalState.verificationCode}
      />
    </motion.div>
  );
}

export default function AdminToursPage() {
  return (
    <Suspense fallback={
      <div className="flex justify-center items-center py-40">
        <Loader2 className="w-10 h-10 animate-spin text-teal-500 opacity-20" />
      </div>
    }>
      <AdminToursContent />
    </Suspense>
  );
}
