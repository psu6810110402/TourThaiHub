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
    onConfirm: () => {},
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

  const fetchCustomerList = async (sch: any, tourName: string) => {
    try {
      const response = await adminApi.getScheduleAttendees(sch.id);
      setCustomerListFor({ ...sch, tourName, customers: response.data || [] });
    } catch (err: any) {
      toast.error(err.response?.data?.message || "ไม่สามารถดึงข้อมูลลูกค้าได้");
    }
  };

  const handleSaveAttendee = async (attendeeId: string) => {
    try {
      await adminApi.updateAttendee(attendeeId, editForm);
      toast.success("บันทึกข้อมูลสำเร็จ");
      setEditingAttendee(null);
      if (customerListFor) fetchCustomerList(customerListFor, customerListFor.tourName);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "ไม่สามารถบันทึกข้อมูลได้");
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
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">
            จัดการทัวร์
          </h1>
          <p className="text-slate-500 mt-2 font-medium italic">
            "บริหารจัดการแพ็คเกจและรอบการเดินทางทั้งหมด"
          </p>
        </div>
        <Link
          href="/admin/tours/create"
          className="flex items-center gap-3 px-8 py-4 bg-emerald-500 hover:bg-teal-500 text-white font-bold text-sm uppercase tracking-wider rounded-2xl transition-all shadow-xl shadow-emerald-500/20 active:scale-95 group"
        >
          <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
          เพิ่มทัวร์ใหม่
        </Link>
      </motion.div>

      <motion.div variants={itemVariants} className="bg-white p-6 rounded-[2rem] shadow-[0_2px_40px_rgba(0,0,0,0.02)] border border-slate-100 flex flex-col md:flex-row gap-4 items-center z-20 relative">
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
            value={selectedType}
            onChange={setSelectedType}
            placeholder="ประเภททัวร์"
            options={[
              { label: "🌅 ทัวร์วันเดียว", value: "ONE_DAY" },
              { label: "📦 แพ็คเกจทัวร์", value: "PACKAGE" },
              { label: "💎 พรีเมียม", value: "PREMIUM" },
            ]}
          />

          <PremiumSelect
            value={selectedSort}
            onChange={setSelectedSort}
            placeholder="เรียงลำดับ"
            options={[
              { label: "🆕 ใหม่ที่สุด", value: "newest" },
              { label: "💰 ราคา: ต่ำ - สูง", value: "price_asc" },
              { label: "💎 ราคา: สูง - ต่ำ", value: "price_desc" },
              { label: "⭐ เรตติ้งสูงสุด", value: "rating_desc" },
            ]}
          />

          <div className="flex items-center gap-3 px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl">
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={showInactive}
                onChange={(e) => setShowInactive(e.target.checked)}
              />
              <div className="w-9 h-5 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-teal-500"></div>
              <span className="ml-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider">แสดงที่ปิดไว้</span>
            </label>
          </div>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="bg-white rounded-[2.5rem] shadow-[0_4px_40px_rgba(0,0,0,0.03)] border border-slate-100 overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center items-center py-40">
            <Loader2 className="w-10 h-10 animate-spin text-teal-500 opacity-20" />
          </div>
        ) : tours?.data?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-40 text-slate-400">
            <AlertCircle className="w-16 h-16 mb-4 opacity-10" />
            <p className="font-bold text-lg">ไม่พบข้อมูลทัวร์</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {tours?.data?.map((tour: any) => (
              <div key={tour.id} className="group hover:bg-slate-50/50 transition-colors">
                <div className="flex items-center justify-between px-8 py-6">
                  <div className="flex items-center gap-6 flex-1 min-w-0">
                    <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center shadow-inner border border-slate-100 shrink-0 overflow-hidden relative group/img">
                      {tour.images && tour.images.length > 0 ? (
                        <img 
                          src={tour.images[0]} 
                          alt={tour.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-110"
                        />
                      ) : (
                        <div className="text-2xl opacity-20">🏝️</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3">
                        <h3 className="font-black text-slate-900 text-lg truncate tracking-tight">
                          {tour.name}
                        </h3>
                        <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-md ${tour.isActive ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
                          {tour.isActive ? "ONLINE" : "OFFLINE"}
                        </span>
                      </div>
                      <p className="text-sm text-slate-400 mt-1 font-bold uppercase tracking-wider flex items-center gap-2">
                        <span className="text-teal-600">฿{Number(tour.price).toLocaleString()}</span>
                        <span className="w-1 h-1 rounded-full bg-slate-200" />
                        <span>{tour.location}</span>
                        <span className="w-1 h-1 rounded-full bg-slate-200" />
                        <span>{tour.duration}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleStatusMutation.mutate({ id: tour.id, isActive: !tour.isActive })}
                      className={`w-10 h-10 flex items-center justify-center rounded-full transition-all border ${tour.isActive ? 'bg-emerald-50 border-emerald-100 text-emerald-600 shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-400'}`}
                      title={tour.isActive ? "ปิด" : "เปิด"}
                    >
                      <div className={`w-2 h-2 rounded-full ${tour.isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                    </button>
                    
                    <div className="w-px h-6 bg-slate-100 mx-1" />

                    <button
                      onClick={() => setExpandedTour(expandedTour === tour.id ? null : tour.id)}
                      className={`w-10 h-10 flex items-center justify-center rounded-full transition-all ${expandedTour === tour.id ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                    >
                      {expandedTour === tour.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </button>

                    <button
                      onClick={() => setExpandedTour(expandedTour === tour.id ? null : tour.id)}
                      className="w-10 h-10 flex items-center justify-center bg-slate-50 text-slate-400 hover:bg-teal-50 hover:text-teal-600 rounded-full transition-all"
                      title="รอบเดินทาง"
                    >
                      <Calendar size={18} />
                    </button>

                    <button
                      onClick={() => {
                        setCloneModalFor(tour);
                        setCloneForm({ name: `${tour.name} (Copy)`, price: String(tour.price), type: tour.type });
                      }}
                      className="w-10 h-10 flex items-center justify-center bg-slate-50 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 rounded-full transition-all"
                    >
                      <Copy size={18} />
                    </button>

                    <Link
                      href={`/admin/tours/edit/${tour.id}`}
                      className="w-10 h-10 flex items-center justify-center bg-slate-50 text-slate-400 hover:bg-blue-50 hover:text-blue-600 rounded-full transition-all"
                    >
                      <Pencil size={18} />
                    </Link>

                    <button
                      onClick={() => setModalState({
                        isOpen: true,
                        title: "ลบทัวร์?",
                        description: `คุณต้องการลบทัวร์ "${tour.name}" ใช่หรือไม่?`,
                        onConfirm: () => softDeleteMutation.mutate(tour.id),
                        type: "danger",
                        confirmText: "ยืนยันการลบ",
                        requireCode: true,
                        verificationCode: tour.name,
                      })}
                      className="w-10 h-10 flex items-center justify-center bg-slate-50 text-slate-400 hover:bg-rose-50 hover:text-rose-600 rounded-full transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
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

      <AnimatePresence>
        {customerListFor && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setCustomerListFor(null); setEditingAttendee(null); }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="text-2xl font-black text-slate-900">รายชื่อลูกค้า</h3>
                <button onClick={() => { setCustomerListFor(null); setEditingAttendee(null); }} className="p-2 hover:bg-white rounded-full transition-colors font-bold text-slate-400 hover:text-red-500"><X size={20} /></button>
              </div>
              <div className="p-8 overflow-y-auto space-y-4">
                {customerListFor.customers?.map((booking: any, idx: number) => (
                  <div key={booking.id || idx} className="bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden">
                    <button onClick={() => setExpandedBooking(expandedBooking === booking.id ? null : booking.id)} className="w-full flex items-center justify-between p-4 hover:bg-slate-100/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-black text-sm">{booking.totalPeople}</div>
                        <div><p className="font-bold text-slate-800">{booking.contactName}</p><p className="text-xs text-slate-400">{booking.contactEmail}</p></div>
                      </div>
                      <ChevronRight className={`w-5 h-5 transition-transform ${expandedBooking === booking.id ? "rotate-90" : ""}`} />
                    </button>
                    {expandedBooking === booking.id && (
                      <div className="p-4 border-t border-slate-100 bg-white space-y-3">
                        {booking.attendees?.map((att: any, attIdx: number) => (
                          <div key={att.id} className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-black">{attIdx + 1}</div>
                              <div><p className="font-bold text-sm">{att.firstName} {att.lastName}</p><span className="text-xs text-slate-400">{att.gender}</span></div>
                            </div>
                            <button onClick={() => { setEditingAttendee(att.id); setEditForm({ firstName: att.firstName, lastName: att.lastName }); }} className="p-2 text-slate-400 hover:text-blue-600"><Pencil size={14} /></button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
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
