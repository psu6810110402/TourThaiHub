"use client";

import React, { useState, useEffect, useCallback } from "react";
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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Schedule {
  id: string;
  startDate: string;
  endDate: string | null;
  timeSlotName: string | null;
  startTime: string | null;
  maxSeats: number;
  bookedSeats: number;
  price: string | null; // Decimal comes as string from API
  status: "AVAILABLE" | "CANCELLED";
  version: number;
  createdAt: string;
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
      resetForm();
      fetchSchedules();
    } catch {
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
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const remainingSeats = (s: Schedule) => s.maxSeats - s.bookedSeats;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-slate-800">
          <Calendar className="inline-block w-5 h-5 mr-2 text-teal-600" />
          รอบทัวร์ — {tourName}
        </h3>
        <Button
          onClick={() => {
            resetForm();
            setShowAddForm(!showAddForm);
          }}
          className="bg-teal-600 hover:bg-teal-700 text-white"
          size="sm"
        >
          <Plus className="w-4 h-4 mr-1" />
          เพิ่มรอบ
        </Button>
      </div>

      {/* Add/Edit Form */}
      {(showAddForm || editingId) && (
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
          <h4 className="font-semibold text-slate-700">
            {editingId ? "แก้ไขรอบทัวร์" : "เพิ่มรอบใหม่"}
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600">
                วันเริ่ม *
              </label>
              <Input
                type="date"
                value={formData.startDate}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFormData({ ...formData, startDate: e.target.value })
                }
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">
                วันสิ้นสุด
              </label>
              <Input
                type="date"
                value={formData.endDate}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFormData({ ...formData, endDate: e.target.value })
                }
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">
                เวลาเริ่ม
              </label>
              <Input
                type="time"
                value={formData.startTime}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFormData({ ...formData, startTime: e.target.value })
                }
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">
                ชื่อรอบ
              </label>
              <Input
                placeholder="เช่น รอบเช้า, รอบบ่าย"
                value={formData.timeSlotName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFormData({ ...formData, timeSlotName: e.target.value })
                }
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">
                จำนวนที่นั่ง *
              </label>
              <Input
                type="number"
                min={1}
                value={formData.maxSeats}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFormData({
                    ...formData,
                    maxSeats: parseInt(e.target.value) || 1,
                  })
                }
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">
                ราคาพิเศษ (บาท)
              </label>
              <Input
                type="number"
                placeholder="ราคาเฉพาะรอบนี้"
                value={formData.price}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFormData({ ...formData, price: e.target.value })
                }
              />
            </div>
          </div>
          <div className="flex gap-2">
            {editingId ? (
              <Button
                onClick={() => {
                  const s = schedules.find((s) => s.id === editingId);
                  if (s) handleUpdate(s);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white"
                size="sm"
              >
                <Edit3 className="w-4 h-4 mr-1" />
                บันทึก
              </Button>
            ) : (
              <Button
                onClick={handleCreate}
                className="bg-teal-600 hover:bg-teal-700 text-white"
                size="sm"
              >
                <Plus className="w-4 h-4 mr-1" />
                สร้าง
              </Button>
            )}
            <Button onClick={resetForm} variant="outline" size="sm">
              ยกเลิก
            </Button>
          </div>
        </div>
      )}

      {/* Schedule List */}
      {isLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-teal-600" />
        </div>
      ) : schedules.length === 0 ? (
        <div className="text-center py-8 text-slate-500">
          ยังไม่มีรอบทัวร์ กดปุ่ม &quot;เพิ่มรอบ&quot; เพื่อสร้างรอบใหม่
        </div>
      ) : (
        <div className="space-y-2">
          {schedules.map((schedule) => (
            <div
              key={schedule.id}
              className={`flex items-center justify-between p-3 rounded-lg border ${
                schedule.status === "CANCELLED"
                  ? "bg-red-50 border-red-200 opacity-60"
                  : remainingSeats(schedule) === 0
                    ? "bg-amber-50 border-amber-200"
                    : "bg-white border-slate-200"
              }`}
            >
              <div className="flex items-center gap-4 flex-1">
                <div className="min-w-[100px]">
                  <div className="text-sm font-semibold text-slate-800">
                    <Calendar className="inline w-3.5 h-3.5 mr-1 text-teal-500" />
                    {formatDate(schedule.startDate)}
                  </div>
                  {schedule.endDate && (
                    <div className="text-xs text-slate-500">
                      ถึง {formatDate(schedule.endDate)}
                    </div>
                  )}
                </div>

                {schedule.startTime && (
                  <div className="text-sm text-slate-600">
                    <Clock className="inline w-3.5 h-3.5 mr-1" />
                    {schedule.startTime}
                  </div>
                )}

                {schedule.timeSlotName && (
                  <span className="text-xs bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full">
                    {schedule.timeSlotName}
                  </span>
                )}

                <div className="text-sm">
                  <Users className="inline w-3.5 h-3.5 mr-1 text-slate-400" />
                  <span
                    className={
                      remainingSeats(schedule) === 0
                        ? "text-red-600 font-bold"
                        : "text-slate-600"
                    }
                  >
                    {schedule.bookedSeats}/{schedule.maxSeats}
                  </span>
                  <span className="text-xs text-slate-400 ml-1">
                    (ว่าง {remainingSeats(schedule)})
                  </span>
                </div>

                {schedule.price && (
                  <div className="text-sm font-medium text-emerald-600">
                    ฿{parseFloat(schedule.price).toLocaleString()}
                  </div>
                )}

                {schedule.status === "CANCELLED" && (
                  <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
                    ยกเลิกแล้ว
                  </span>
                )}
              </div>

              {schedule.status !== "CANCELLED" && (
                <div className="flex gap-1 ml-2">
                  <button
                    onClick={() => startEdit(schedule)}
                    className="p-1.5 rounded hover:bg-slate-100 text-slate-500 hover:text-blue-600 transition-colors"
                    title="แก้ไข"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(schedule.id);
                      toast.success("คัดลอก ID แล้ว");
                    }}
                    className="p-1.5 rounded hover:bg-slate-100 text-slate-500 hover:text-teal-600 transition-colors"
                    title="คัดลอก ID"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(schedule.id)}
                    className="p-1.5 rounded hover:bg-red-50 text-slate-500 hover:text-red-600 transition-colors"
                    title="ลบ"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
