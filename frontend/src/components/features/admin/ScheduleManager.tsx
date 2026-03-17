"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { adminApi } from "@/lib/admin.api";
import toast from "react-hot-toast";
import {
  Plus,
  Trash2,
  Calendar,
  Clock,
  Users,
  Edit3,
  Loader2,
  Copy,
  ChevronDown,
  ChevronRight,
  Eye,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Save,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "../../ui/badge";

interface Schedule {
  id: string;
  startDate: string;
  endDate: string | null;
  timeSlotName: string | null;
  startTime: string | null;
  maxSeats: number;
  bookedSeats: number;
  price: string | null;
  status: "AVAILABLE" | "CANCELLED";
  version: number;
  createdAt: string;
}

interface Attendee {
  id: string;
  firstName: string;
  lastName: string;
  gender: string;
  dateOfBirth: string;
  allergy: string | null;
  bookingId: string;
  bookingCode: string;
  contactName: string;
  contactPhone: string;
  paymentStatus: string;
  netPrice: string;
  createdAt: string;
}

interface Booking {
  id: string;
  bookingCode: string;
  contactName: string;
  contactPhone: string;
  totalPeople: number;
  status: string;
  paymentStatus: string;
}

interface ScheduleManagerProps {
  tourId: string;
  tourName: string;
}

export default function ScheduleManager({
  tourId,
  tourName,
}: ScheduleManagerProps) {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("ALL");

  // Form state
  const [formData, setFormData] = useState({
    startDate: "",
    endDate: "",
    timeSlotName: "",
    startTime: "",
    maxSeats: 20,
    price: "",
  });

  const fetchSchedules = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await adminApi.getSchedulesByTour(tourId);
      setSchedules(data);
    } catch {
      toast.error("โหลดรอบทัวร์ล้มเหลว");
    } finally {
      setIsLoading(false);
    }
  }, [tourId]);

  useEffect(() => {
    fetchSchedules();
  }, [fetchSchedules]);

  const resetForm = () => {
    setFormData({
      startDate: "",
      endDate: "",
      timeSlotName: "",
      startTime: "",
      maxSeats: 20,
      price: "",
    });
    setShowAddForm(false);
    setEditingId(null);
  };

  const handleCreate = async () => {
    if (!formData.startDate || formData.maxSeats < 1) {
      toast.error("กรุณากรอกวันที่และจำนวนที่นั่ง");
      return;
    }

    try {
      await adminApi.createSchedule({
        tourId,
        startDate: formData.startDate,
        endDate: formData.endDate || undefined,
        timeSlotName: formData.timeSlotName || undefined,
        startTime: formData.startTime || undefined,
        maxSeats: formData.maxSeats,
        price: formData.price ? parseFloat(formData.price) : undefined,
      });
      toast.success("สร้างรอบทัวร์สำเร็จ");
      resetForm();
      fetchSchedules();
    } catch {
      toast.error("สร้างรอบทัวร์ล้มเหลว");
    }
  };

  const handleUpdate = async (schedule: Schedule) => {
    if (formData.maxSeats < schedule.bookedSeats) {
      toast.error(`จำนวนที่นั่งสูงสุดต้องไม่น้อยกว่าจำนวนที่จองแล้ว (${schedule.bookedSeats} ที่นั่ง)`);
      return;
    }

    // Capture old state for rollback
    const oldSchedules = [...schedules];
    const newPrice = formData.price ? parseFloat(formData.price).toString() : null;
    const newMaxSeats = formData.maxSeats;

    // Optimistic Update
    setSchedules((prev) =>
      prev.map((s) =>
        s.id === schedule.id
          ? { ...s, price: newPrice, maxSeats: newMaxSeats }
          : s
      )
    );
    setEditingId(null);

    try {
      await adminApi.updateSchedule(schedule.id, {
        startDate: formData.startDate || undefined,
        endDate: formData.endDate || undefined,
        timeSlotName: formData.timeSlotName || undefined,
        startTime: formData.startTime || undefined,
        maxSeats: formData.maxSeats,
        price: formData.price ? parseFloat(formData.price) : undefined,
        version: schedule.version,
      });
      toast.success("อัพเดตรอบทัวร์สำเร็จ");
      fetchSchedules(); // Refresh to get the latest version/metadata
    } catch {
      // Rollback on error
      setSchedules(oldSchedules);
      toast.error("อัพเดตล้มเหลว อาจมีการแก้ไขพร้อมกัน กรุณารีเฟรช");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("ยืนยันการลบรอบทัวร์นี้?")) return;

    try {
      await adminApi.deleteSchedule(id);
      toast.success("ลบรอบทัวร์สำเร็จ");
      fetchSchedules();
    } catch {
      toast.error("ไม่สามารถลบได้ อาจมีรายการจองที่ยังไม่เสร็จสิ้น");
    }
  };

  const startEdit = (schedule: Schedule) => {
    setEditingId(schedule.id);
    setFormData({
      startDate: schedule.startDate.split("T")[0],
      endDate: schedule.endDate ? schedule.endDate.split("T")[0] : "",
      timeSlotName: schedule.timeSlotName || "",
      startTime: schedule.startTime || "",
      maxSeats: schedule.maxSeats,
      price: schedule.price || "",
    });
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("th-TH", {
      day: "numeric",
      month: "short",
    });
  };

  const getMonthHeader = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("th-TH", {
      month: "long",
      year: "numeric",
    });
  };

  const filteredSchedules = useMemo(() => {
    return schedules.filter((s) => {
      if (filterStatus === "ALL") return true;
      if (filterStatus === "CANCELLED") return s.status === "CANCELLED";
      if (filterStatus === "FULL") return s.bookedSeats >= s.maxSeats && s.status !== "CANCELLED";
      if (filterStatus === "AVAILABLE") return s.bookedSeats < s.maxSeats && s.status !== "CANCELLED";
      return true;
    });
  }, [schedules, filterStatus]);

  const groupedSchedules = useMemo(() => {
    const groups: { [key: string]: Schedule[] } = {};
    filteredSchedules.forEach((s) => {
      const monthYear = getMonthHeader(s.startDate);
      if (!groups[monthYear]) groups[monthYear] = [];
      groups[monthYear].push(s);
    });
    return groups;
  }, [filteredSchedules]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-black text-slate-900 tracking-tight">
            <Calendar className="inline-block w-6 h-6 mr-2 text-teal-600 mb-1" />
            จัดการรอบการเดินทาง
          </h3>
          <p className="text-sm text-slate-500 font-bold ml-8">{tourName}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-slate-100/50 border border-slate-200/50 p-1.5 rounded-2xl">
            {["ALL", "AVAILABLE", "FULL", "CANCELLED"].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 text-[10px] font-black rounded-xl transition-all ${
                  filterStatus === status
                    ? "bg-white text-teal-600 shadow-[0_2px_10px_rgba(0,0,0,0.05)] ring-1 ring-slate-200/50"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {status === "ALL" && "ทั้งหมด"}
                {status === "AVAILABLE" && "ว่าง"}
                {status === "FULL" && "เต็ม"}
                {status === "CANCELLED" && "ยกเลิก"}
              </button>
            ))}
          </div>
          <Button
            onClick={() => {
              resetForm();
              setShowAddForm(!showAddForm);
            }}
            className="bg-emerald-500 hover:bg-teal-600 text-white rounded-2xl font-black h-11 px-6 shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
          >
            <Plus className="w-5 h-5 mr-2" />
            เพิ่มรอบ
          </Button>
        </div>
      </div>

      {/* Add Form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white border-2 border-slate-100 rounded-3xl p-6 shadow-xl shadow-slate-200/50 space-y-4"
          >
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-black text-slate-900 uppercase tracking-wider text-xs flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-teal-500" />
                สร้างรอบเดินทางใหม่
              </h4>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider ml-1">วันเริ่ม</label>
                <Input type="date" value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} className="h-10 rounded-xl font-bold border-slate-100" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider ml-1">วันสิ้นสุด</label>
                <Input type="date" value={formData.endDate} onChange={(e) => setFormData({ ...formData, endDate: e.target.value })} className="h-10 rounded-xl font-bold border-slate-100" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider ml-1">เวลา</label>
                <Input type="time" value={formData.startTime} onChange={(e) => setFormData({ ...formData, startTime: e.target.value })} className="h-10 rounded-xl font-bold border-slate-100" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider ml-1">ชื่อรอบ</label>
                <Input placeholder="เช่น เช้า" value={formData.timeSlotName} onChange={(e) => setFormData({ ...formData, timeSlotName: e.target.value })} className="h-10 rounded-xl font-bold border-slate-100" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider ml-1">ที่นั่ง</label>
                <Input type="number" min={1} value={formData.maxSeats} onChange={(e) => setFormData({ ...formData, maxSeats: parseInt(e.target.value) || 1 })} className="h-10 rounded-xl font-bold border-slate-100" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider ml-1 text-emerald-600">ราคาพิเศษ</label>
                <Input type="number" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} className="h-10 rounded-xl font-bold border-emerald-100 bg-emerald-50/10" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button onClick={resetForm} variant="ghost" className="rounded-xl font-bold text-slate-500">ยกเลิก</Button>
              <Button onClick={handleCreate} className="bg-teal-600 hover:bg-teal-700 text-white rounded-xl px-8 font-black">ยืนยันการเพิ่ม</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Schedule Table */}
      <div className="bg-white border border-slate-100 rounded-[2rem] overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-teal-500" />
            <p className="text-slate-400 font-bold uppercase tracking-wider text-xs">กำลังโหลดข้อมูลรอบทัวร์...</p>
          </div>
        ) : schedules.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
              <Calendar className="w-8 h-8 text-slate-300" />
            </div>
            <p className="text-slate-400 font-bold uppercase tracking-wider text-xs">ยังไม่มีข้อมูลรอบการเดินทางในขณะนี้</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            {Object.entries(groupedSchedules).map(([month, monthSchedules]) => (
              <div key={month} className="relative">
                <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-xl px-6 py-3 border-y border-slate-100/50 flex items-center justify-between shadow-sm">
                  <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.3em]">{month}</h4>
                  <span className="text-[9px] font-black bg-slate-900 text-white px-3 py-1 rounded-full shadow-lg shadow-slate-200">
                    {monthSchedules.length} รอบ
                  </span>
                </div>
                <div className="divide-y divide-slate-50/50">
                  {monthSchedules.map((schedule) => (
                    <ScheduleRow
                      key={schedule.id}
                      schedule={schedule}
                      isEditing={editingId === schedule.id}
                      isExpanded={expandedId === schedule.id}
                      onEdit={() => startEdit(schedule)}
                      onExpand={() => setExpandedId(expandedId === schedule.id ? null : schedule.id)}
                      onDelete={() => handleDelete(schedule.id)}
                      formData={formData}
                      setFormData={setFormData}
                      onSave={() => handleUpdate(schedule)}
                      onCancel={resetForm}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ScheduleRow({
  schedule,
  isEditing,
  isExpanded,
  onEdit,
  onExpand,
  onDelete,
  formData,
  setFormData,
  onSave,
  onCancel,
}: {
  schedule: Schedule;
  isEditing: boolean;
  isExpanded: boolean;
  onEdit: () => void;
  onExpand: () => void;
  onDelete: () => void;
  formData: any;
  setFormData: any;
  onSave: () => void;
  onCancel: () => void;
}) {
  const occupancyPercent = (schedule.bookedSeats / schedule.maxSeats) * 100;
  const getOccupancyColor = () => {
    if (occupancyPercent >= 90) return "bg-rose-500";
    if (occupancyPercent >= 70) return "bg-amber-500";
    return "bg-emerald-500";
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("th-TH", {
      day: "numeric",
      weekday: "short",
    });
  };

  return (
    <div className={`group transition-all duration-300 ${isExpanded ? "bg-slate-50/80 shadow-inner" : "hover:bg-white hover:shadow-xl hover:shadow-slate-200/50 hover:-translate-y-0.5"}`}>
      <div className="px-6 py-3 flex items-center gap-4 relative">
        {/* Glow effect on hover */}
        {!isExpanded && !isEditing && (
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-teal-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        )}

        {/* Date & Time */}
        <div className="w-28 shrink-0 flex flex-col items-center justify-center bg-slate-50/50 rounded-2xl py-2 group-hover:bg-white transition-colors border border-transparent group-hover:border-slate-100">
          <div className="text-[10px] font-black text-teal-600 uppercase tracking-wider leading-none mb-1">
            {new Date(schedule.startDate).toLocaleDateString("th-TH", { weekday: "short" })}
          </div>
          <div className="text-2xl font-black text-slate-900 tracking-tighter leading-none">
            {new Date(schedule.startDate).toLocaleDateString("th-TH", { day: "numeric" })}
          </div>
          <div className="text-[10px] font-bold text-slate-400 mt-1 uppercase">
            {schedule.startTime || "—"} {schedule.timeSlotName && <span>({schedule.timeSlotName})</span>}
          </div>
        </div>

        {/* Occupancy Bar */}
        <div className="flex-1 min-w-[150px] px-2">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Users className="w-3.5 h-3.5 text-teal-600" />
              <div className="flex items-baseline gap-1">
                <span className="text-sm font-black text-slate-900">{schedule.bookedSeats}</span>
                <span className="text-[10px] font-bold text-slate-300">/</span>
                {isEditing ? (
                  <input
                    type="number"
                    value={formData.maxSeats}
                    autoFocus
                    onChange={(e) => setFormData({ ...formData, maxSeats: parseInt(e.target.value) || 1 })}
                    className="w-12 bg-white border border-slate-200 rounded-lg px-2 focus:ring-4 focus:ring-teal-500/10 outline-none h-6 text-xs font-black text-center"
                  />
                ) : (
                  <span className="text-xs font-black text-slate-400">{schedule.maxSeats}</span>
                )}
              </div>
            </div>
            <div className={`px-2 py-0.5 rounded-full text-[10px] font-black tracking-tighter ${occupancyPercent >= 90 ? "bg-rose-50 text-rose-500" : "bg-emerald-50 text-emerald-600"}`}>
              {Math.round(occupancyPercent)}%
            </div>
          </div>
          <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden p-0.5 shadow-inner border border-slate-100">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${occupancyPercent}%` }}
              className={`h-full rounded-full transition-all duration-500 ${
                occupancyPercent >= 90 ? "bg-gradient-to-r from-rose-400 to-rose-600 shadow-[0_0_12px_rgba(244,63,94,0.3)]" : 
                occupancyPercent >= 70 ? "bg-gradient-to-r from-amber-400 to-orange-500" : 
                "bg-gradient-to-r from-emerald-400 to-teal-500 shadow-[0_0_12px_rgba(16,185,129,0.2)]"
              }`}
            />
          </div>
        </div>

        {/* Price */}
        <div className="w-28 shrink-0 px-2 flex justify-center">
          {isEditing ? (
            <div className="relative w-full">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-teal-600 font-black">฿</span>
              <input
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500/30 outline-none pl-6 h-10 font-black text-teal-700 text-sm transition-all"
              />
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div className="text-lg font-black text-slate-900 tracking-tighter flex items-center gap-0.5">
                <span className="text-xs font-bold text-teal-600">฿</span>
                {schedule.price ? parseFloat(schedule.price).toLocaleString() : "—"}
              </div>
              <div className="text-[9px] font-black uppercase text-slate-400 tracking-wider mt-0.5">ราคาปกติ</div>
            </div>
          )}
        </div>

        {/* Status */}
        <div className="w-28 shrink-0 hidden sm:flex justify-center">
          {schedule.status === "CANCELLED" ? (
            <div className="px-3 py-1.5 rounded-full bg-rose-50 text-rose-500 border border-rose-100 flex items-center gap-1.5 shadow-sm">
              <XCircle className="w-3.5 h-3.5" />
              <span className="text-[10px] font-black uppercase tracking-wider">Cancelled</span>
            </div>
          ) : schedule.bookedSeats >= schedule.maxSeats ? (
            <div className="px-3 py-1.5 rounded-full bg-amber-50 text-amber-600 border border-amber-100 flex items-center gap-1.5 shadow-sm">
              <AlertCircle className="w-3.5 h-3.5" />
              <span className="text-[10px] font-black uppercase tracking-wider">Full</span>
            </div>
          ) : (
            <div className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center gap-1.5 shadow-sm animate-in fade-in zoom-in duration-300">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-wider">Active</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-100 ml-2">
          {isEditing ? (
            <div className="flex gap-1.5">
              <Button onClick={onSave} size="sm" className="h-9 w-9 p-0 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-lg shadow-emerald-200 transition-all active:scale-90">
                <Save className="w-4 h-4" />
              </Button>
              <Button onClick={onCancel} size="sm" variant="ghost" className="h-9 w-9 p-0 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all">
                <X className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <div className="flex gap-1">
              <button 
                data-testid="expand-schedule-btn"
                onClick={onExpand} 
                className={`w-9 h-9 flex items-center justify-center rounded-xl transition-all ${isExpanded ? "bg-teal-50 text-teal-600 shadow-inner" : "text-slate-400 hover:bg-teal-50 hover:text-teal-600"}`}
                title="ดูรายชื่อลูกค้า"
              >
                <Users className="w-4.5 h-4.5" />
              </button>
              <button 
                onClick={onEdit} 
                className="w-9 h-9 flex items-center justify-center rounded-xl text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition-all"
                title="แก้ไขรอบ"
              >
                <Edit3 className="w-4.5 h-4.5" />
              </button>
              <button 
                onClick={onDelete} 
                className="w-9 h-9 flex items-center justify-center rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-all"
                title="ลบ"
              >
                <Trash2 className="w-4.5 h-4.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Expanded Content: Customer Roster */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-slate-50 bg-slate-50/30"
          >
            <CustomerRoster scheduleId={schedule.id} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CustomerRoster({ scheduleId }: { scheduleId: string }) {
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState({
    total: 0,
    pages: 0,
    current: 1,
  });

  const calculateAge = (dob: string) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const getAgeLabel = (dob: string) => {
    const age = calculateAge(dob);
    if (age < 12)
      return (
        <Badge className="bg-blue-50 text-blue-600 border-blue-100 text-[10px] font-bold">
          เด็ก (Child)
        </Badge>
      );
    return (
      <Badge className="bg-slate-900 text-white border-none text-[10px] font-black uppercase">
        ผู้ใหญ่ (Adult)
      </Badge>
    );
  };

  const fetchRoster = useCallback(
    async (page: number = 1) => {
      setIsLoading(true);
      try {
        const res = await adminApi.getScheduleAttendees(scheduleId, {
          page,
          limit: 20,
        });
        setAttendees(res.data);
        setPagination({
          total: res.meta.total,
          pages: res.meta.totalPages,
          current: res.meta.page,
        });
      } catch {
        toast.error("โหลดรายชื่อผู้เดินทางล้มเหลว");
      } finally {
        setIsLoading(false);
      }
    },
    [scheduleId],
  );

  useEffect(() => {
    fetchRoster();
  }, [fetchRoster]);

  if (isLoading) {
    return (
      <div className="p-8 space-y-4">
        <div className="h-8 w-full bg-slate-100 animate-pulse rounded-xl" />
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-12 w-full bg-slate-50 animate-pulse rounded-lg" />
        ))}
      </div>
    );
  }

  if (attendees.length === 0) {
    return (
      <div className="px-10 py-16 text-center">
        <div className="bg-white/50 inline-flex flex-col items-center gap-4 px-10 py-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <div className="w-16 h-16 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-200">
            <Users className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-black text-slate-900 uppercase tracking-wider">
              ยังไม่มีผู้เดินทาง
            </p>
            <p className="text-xs text-slate-400 font-bold italic">
              ไม่มีข้อมูลการจองสำหรับรอบการเดินทางนี้
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="overflow-x-auto rounded-[2rem] border border-slate-100 bg-white shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-100">
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">
                ลำดับ
              </th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">
                ชื่อ-นามสกุล
              </th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">
                ประเภท
              </th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">
                เพศ
              </th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">
                แพ้อาหาร
              </th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">
                รหัสการจอง / ผู้ติดต่อ
              </th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">
                สถานะจ่ายเงิน
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {attendees.map((att, idx) => (
              <tr
                key={att.id}
                className="hover:bg-teal-50/30 transition-colors group"
              >
                <td className="px-6 py-4 text-xs font-bold text-slate-400">
                  {(pagination.current - 1) * 20 + idx + 1}
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm font-black text-slate-900 leading-tight">
                    {att.firstName} {att.lastName}
                  </div>
                  <div className="text-[10px] text-slate-400 font-bold mt-0.5">
                    {att.dateOfBirth
                      ? new Date(att.dateOfBirth).toLocaleDateString("th-TH")
                      : "—"}
                  </div>
                </td>
                <td className="px-6 py-4">
                  {att.dateOfBirth ? getAgeLabel(att.dateOfBirth) : "—"}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`text-[10px] font-black uppercase tracking-tighter ${
                      att.gender === "MALE"
                        ? "text-blue-500"
                        : att.gender === "FEMALE"
                          ? "text-pink-500"
                          : "text-slate-400"
                    }`}
                  >
                    {att.gender}
                  </span>
                </td>
                <td className="px-6 py-4">
                  {att.allergy ? (
                    <Badge className="bg-rose-50 text-rose-600 border-rose-100 text-[10px] font-bold">
                      ⚠️ {att.allergy}
                    </Badge>
                  ) : (
                    <span className="text-xs text-slate-300 italic">—</span>
                  )}
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="text-xs font-black text-teal-600">
                      #{att.bookingCode}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500">
                      👤 {att.contactName}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <Badge
                    variant="outline"
                    className={`text-[9px] font-black uppercase tracking-widest border-none ${
                      att.paymentStatus === "PAID"
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-amber-50 text-amber-600"
                    }`}
                  >
                    {att.paymentStatus}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination.pages > 1 && (
        <div className="flex justify-center mt-8 gap-1.5">
          {Array.from({ length: pagination.pages }).map((_, i) => (
            <button
              key={i}
              onClick={() => fetchRoster(i + 1)}
              className={`min-w-[40px] h-10 rounded-xl text-xs font-black transition-all ${
                pagination.current === i + 1
                  ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20 scale-105"
                  : "bg-white text-slate-400 hover:text-slate-900 border border-slate-100 hover:border-slate-300"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
