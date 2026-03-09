/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/admin.api";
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
} from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

export default function AdminToursPage() {
  const queryClient = useQueryClient();

  const [selectedSchedule, setSelectedSchedule] = useState<any | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelProgress, setCancelProgress] = useState<number | null>(null);
  const [cancelStatus, setCancelStatus] = useState<string | null>(null);

  const [addScheduleFor, setAddScheduleFor] = useState<any | null>(null);

  const [customerListFor, setCustomerListFor] = useState<any | null>(null);
  const [expandedTour, setExpandedTour] = useState<string | null>(null);
  const [tourSearch, setTourSearch] = useState("");

  // New schedule form state
  const [schedStartDate, setSchedStartDate] = useState("");
  const [schedEndDate, setSchedEndDate] = useState("");
  const [schedStartTime, setSchedStartTime] = useState("");
  const [schedEndTime, setSchedEndTime] = useState("");
  const [schedTimeSlotName, setSchedTimeSlotName] = useState("");
  const [schedMaxSeats, setSchedMaxSeats] = useState(20);
  const [schedPrice, setSchedPrice] = useState("");

  const { data: tours, isLoading } = useQuery({
    queryKey: ["admin", "tours", tourSearch],
    queryFn: () =>
      adminApi.getTours(tourSearch ? { search: tourSearch, all: true } : { all: true }),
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


  const fetchCustomerList = async (schedule: any, tourName: string) => {
    try {
      const data = await adminApi.getTourBookings(
        schedule.tourId || schedule.id,
      );
      setCustomerListFor({
        ...schedule,
        tourName,
        customers: data?.data || data || [],
      });
    } catch {
      toast.error("โหลดรายชื่อลูกค้าล้มเหลว");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            ทัวร์และรอบการเดินทาง
          </h1>
          <p className="text-slate-500 mt-1">
            จัดการข้อมูลทัวร์ โคลน เพิ่มรอบ ดูลูกค้า
          </p>
        </div>
        <Link
          href="/admin/tours/create"
          className="flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-lg transition-colors"
        >
          <Plus className="w-5 h-5" /> เพิ่มทัวร์ใหม่
        </Link>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div className="relative max-w-md">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="ค้นหาชื่อทัวร์..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
            value={tourSearch}
            onChange={(e) => setTourSearch(e.target.value)}
          />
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
            { }
            {tours?.data?.map((tour: any) => (
              <div
                key={tour.id}
                className="hover:bg-slate-50/30 transition-colors"
              >
                {/* ── Tour Header Row ───────────────────────── */}
                <div className="flex items-center justify-between px-6 py-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      <h3 className="font-bold text-slate-900 text-base truncate">
                        {tour.name}
                      </h3>
                      <span
                        className={`px-2 py-0.5 text-xs font-semibold rounded ${tour.type === "ONE_DAY" ? "bg-amber-100 text-amber-700" : "bg-blue-100 text-blue-700"}`}
                      >
                        {tour.type === "ONE_DAY" ? "1 Day Trip" : "Package"}
                      </span>
                      <span
                        className={`px-2 py-0.5 text-xs font-semibold rounded ${tour.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                      >
                        {tour.isActive ? "Active" : "ปิด"}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 mt-1">
                      {tour.location} • ฿{Number(tour.price).toLocaleString()} •{" "}
                      {tour.duration} • {tour.schedules?.length || 0} รอบ
                    </p>
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() =>
                        setExpandedTour(
                          expandedTour === tour.id ? null : tour.id,
                        )
                      }
                      className="p-2 text-slate-400 hover:text-slate-700 transition-colors"
                      title="ดูรอบการเดินทาง"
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
                      className="p-2 text-slate-400 hover:text-teal-600 transition-colors"
                      title="เพิ่มรอบ"
                    >
                      <Calendar className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => {
                        setCloneModalFor(tour);
                        setCloneForm({
                          name: `${tour.name} (Copy)`,
                          price: String(tour.price),
                          category: tour.category || "",
                          location: tour.location || "",
                          type: tour.type,
                          startDate: tour.startDate ? new Date(tour.startDate).toISOString().split('T')[0] : "",
                          endDate: tour.endDate ? new Date(tour.endDate).toISOString().split('T')[0] : "",
                          startTime: tour.startTime || "08:00",
                          endTime: tour.endTime || "17:00",
                        });
                      }}
                      className="p-2 text-slate-400 hover:text-purple-600 transition-colors"
                      title="โคลนทัวร์และแก้ไข"
                    >
                      <Copy className="w-5 h-5" />
                    </button>
                    <Link
                      href={`/admin/tours/edit/${tour.id}`}
                      className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                      title="แก้ไข"
                    >
                      <Pencil className="w-5 h-5" />
                    </Link>
                    <button
                      onClick={() => {
                        if (confirm(`ลบทัวร์ "${tour.name}"?`))
                          softDeleteMutation.mutate(tour.id);
                      }}
                      disabled={softDeleteMutation.isPending}
                      className="p-2 text-slate-400 hover:text-red-600 transition-colors disabled:opacity-50"
                      title="ลบ"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* ── Expanded: Schedule List ──────────────── */}
                {expandedTour === tour.id && (
                  <div className="px-6 pb-4">
                    <div className="bg-slate-50 rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2">
                          <Calendar className="w-4 h-4" /> รอบการเดินทาง
                        </h4>
                      </div>

                      {tour.schedules?.length > 0 ? (

                        tour.schedules.map((sch: any) => (
                          <div
                            key={sch.id}
                            className="flex justify-between items-center bg-white p-3 rounded-lg border border-slate-100 shadow-sm"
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
                              <p className="text-xs text-slate-500 mt-1">
                                จองแล้ว {sch.bookedSeats}/{sch.maxSeats} ที่นั่ง
                                {sch.price &&
                                  ` • ฿${Number(sch.price).toLocaleString()}`}
                              </p>
                            </div>

                            <div className="flex items-center gap-1">
                              {sch.status === "CANCELLED" ? (
                                <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">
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
                                  {sch.bookedSeats > 0 && (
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
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-slate-400 italic text-center py-4">
                          ยังไม่มีรอบ — คลิกปุ่ม{" "}
                          <Calendar className="w-4 h-4 inline" /> เพื่อเพิ่ม
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ═══ Modal: เพิ่มรอบการเดินทาง ═══════════════════════ */}
      {addScheduleFor && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Calendar className="w-6 h-6 text-teal-500" />
                  เพิ่มรอบการเดินทาง
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  {addScheduleFor.name}
                </p>
              </div>
              <button
                onClick={() => {
                  setAddScheduleFor(null);
                  resetScheduleForm();
                }}
                className="p-2 hover:bg-slate-100 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {/* Tour type badge */}
              <div
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium ${addScheduleFor.type === "ONE_DAY" ? "bg-amber-50 text-amber-700 border border-amber-200" : "bg-blue-50 text-blue-700 border border-blue-200"}`}
              >
                {addScheduleFor.type === "ONE_DAY"
                  ? "🌅 1 Day Trip — เลือกวัน + รอบเวลา"
                  : "📦 Package — เลือกวันเริ่ม + วันจบ"}
              </div>

              {/* วันเริ่ม */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  วันเริ่มต้น *
                </label>
                <input
                  type="date"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  value={schedStartDate}
                  onChange={(e) => setSchedStartDate(e.target.value)}
                />
              </div>

              {/* วันจบ (Package only) */}
              {addScheduleFor.type === "PACKAGE" && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    วันจบ *
                  </label>
                  <input
                    type="date"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    value={schedEndDate}
                    onChange={(e) => setSchedEndDate(e.target.value)}
                  />
                </div>
              )}

              {/* เวลา (1 Day only) */}
              {addScheduleFor.type === "ONE_DAY" && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      ชื่อรอบ
                    </label>
                    <select
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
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
                      <option value="">— เลือกรอบ —</option>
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
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        เวลาเริ่ม
                      </label>
                      <input
                        type="time"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                        value={schedStartTime}
                        onChange={(e) => setSchedStartTime(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        เวลาจบ
                      </label>
                      <input
                        type="time"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                        value={schedEndTime}
                        onChange={(e) => setSchedEndTime(e.target.value)}
                      />
                    </div>
                  </div>
                </>
              )}

              {/* จำนวนที่นั่ง + ราคา */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    จำนวนที่นั่ง
                  </label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    value={schedMaxSeats}
                    onChange={(e) => setSchedMaxSeats(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    ราคา (บาท)
                  </label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    value={schedPrice}
                    onChange={(e) => setSchedPrice(e.target.value)}
                    placeholder={String(addScheduleFor.price)}
                  />
                </div>
              </div>
            </div>
            <div className="p-4 border-t border-slate-100 flex justify-end gap-3 bg-slate-50">
              <button
                onClick={() => {
                  setAddScheduleFor(null);
                  resetScheduleForm();
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition-colors"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => handleAddSchedule(addScheduleFor)}
                className="px-6 py-2 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-lg transition-colors shadow-md shadow-teal-500/20"
              >
                เพิ่มรอบ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ Modal: ดูรายชื่อลูกค้า ═══════════════════════════ */}
      {customerListFor && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden max-h-[80vh] flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Users className="w-6 h-6 text-blue-500" />
                  รายชื่อลูกค้า
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  {customerListFor.tourName}
                </p>
              </div>
              <button
                onClick={() => setCustomerListFor(null)}
                className="p-2 hover:bg-slate-100 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1">
              {customerListFor.customers?.length > 0 ? (
                <div className="space-y-3">
                  { }
                  {customerListFor.customers.map(
                    (booking: any, idx: number) => (
                      <div
                        key={booking.id || idx}
                        className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-100"
                      >
                        <div>
                          <p className="font-medium text-slate-800">
                            {booking.contactName ||
                              booking.user?.firstName ||
                              "ไม่ระบุ"}
                          </p>
                          <p className="text-xs text-slate-500">
                            {booking.contactPhone || booking.user?.phone} •{" "}
                            {booking.contactEmail || booking.user?.email}
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {booking.totalPeople} ท่าน • ฿
                            {Number(
                              booking.netPrice || booking.totalPrice,
                            ).toLocaleString()}
                          </p>
                        </div>
                        <span
                          className={`px-2 py-0.5 text-xs font-semibold rounded ${booking.status === "CONFIRMED"
                            ? "bg-green-100 text-green-700"
                            : booking.status === "CANCELLED"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-700"
                            }`}
                        >
                          {booking.status === "CONFIRMED"
                            ? "ยืนยัน"
                            : booking.status === "CANCELLED"
                              ? "ยกเลิก"
                              : "รอดำเนินการ"}
                        </span>
                      </div>
                    ),
                  )}
                </div>
              ) : (
                <p className="text-center text-slate-400 italic py-8">
                  ยังไม่มีลูกค้าจองรอบนี้
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ═══ Modal: Mass Cancel ════════════════════════════════ */}
      {selectedSchedule && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <AlertCircle className="w-6 h-6 text-red-500" />
                ยกเลิกรอบการเดินทาง
              </h3>
            </div>
            <div className="p-6 bg-slate-50">
              <p className="text-sm text-slate-600 mb-4">
                ยกเลิกรอบ <strong>{selectedSchedule.tourName}</strong> วันที่{" "}
                <strong>
                  {new Date(selectedSchedule.startDate).toLocaleDateString(
                    "th-TH",
                  )}
                </strong>
                — คืนเงิน {selectedSchedule.bookedSeats} ท่าน
              </p>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  เหตุผล
                </label>
                <input
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:outline-none"
                  placeholder="เช่น สภาพอากาศรุนแรง"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  disabled={cancelStatus !== null}
                />
              </div>
              {cancelStatus !== null && (
                <div className="mt-4 bg-white p-4 rounded-xl border shadow-sm">
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-bold text-slate-700">
                      สถานะ
                    </span>
                    <span className="text-xs font-semibold px-2 py-1 rounded bg-slate-100">
                      {cancelStatus}
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-red-500 h-2.5 rounded-full transition-all"
                      style={{ width: `${cancelProgress || 0}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
            <div className="p-4 border-t flex justify-end gap-3">
              <button
                onClick={() => {
                  setSelectedSchedule(null);
                  setCancelReason("");
                  setCancelStatus(null);
                  setCancelProgress(null);
                }}
                disabled={cancelStatus !== null && cancelStatus !== "completed"}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg disabled:opacity-50"
              >
                ปิด
              </button>
              {cancelStatus === null && (
                <button
                  onClick={startMassCancel}
                  disabled={!cancelReason}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg disabled:opacity-50 shadow-md shadow-red-500/20"
                >
                  เริ่มยกเลิก
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ═══ Modal: Clone & Edit ═══════════════════════════ */}
      {cloneModalFor && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-100">
            <div className="p-8 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center shadow-sm">
                    <Copy className="w-6 h-6" />
                  </div>
                  โคลนทัวร์ใหม่
                </h3>
                <p className="text-xs font-black text-slate-400 mt-2 uppercase tracking-widest border-l-4 border-purple-500 pl-3">
                  ต้นฉบับ: {cloneModalFor.name}
                </p>
              </div>
              <button
                onClick={() => setCloneModalFor(null)}
                className="w-10 h-10 flex items-center justify-center hover:bg-white rounded-full transition-colors text-slate-400 hover:text-red-500 shadow-sm border border-transparent hover:border-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                    ชื่อทัวร์ใหม่
                  </label>
                  <input
                    type="text"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-900 font-bold focus:bg-white focus:outline-none focus:ring-4 focus:ring-purple-500/10 placeholder:text-slate-300 transition-all shadow-inner"
                    value={cloneForm.name}
                    onChange={(e) =>
                      setCloneForm({ ...cloneForm, name: e.target.value })
                    }
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                      ราคา (บาท)
                    </label>
                    <input
                      type="number"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-900 font-bold focus:bg-white focus:outline-none focus:ring-4 focus:ring-purple-500/10 transition-all shadow-inner"
                      value={cloneForm.price}
                      onChange={(e) =>
                        setCloneForm({ ...cloneForm, price: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                      หมวดหมู่
                    </label>
                    <select
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-900 font-bold focus:bg-white focus:outline-none focus:ring-4 focus:ring-purple-500/10 transition-all shadow-inner"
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

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                    สถานที่ / จังหวัด
                  </label>
                  <input
                    type="text"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-900 font-bold focus:bg-white focus:outline-none focus:ring-4 focus:ring-purple-500/10 transition-all shadow-inner"
                    value={cloneForm.location}
                    onChange={(e) =>
                      setCloneForm({ ...cloneForm, location: e.target.value })
                    }
                  />
                </div>

                {/* 🕒 Time & Date Settings */}
                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 space-y-4">
                  <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-widest flex items-center gap-2">
                    <Clock className="w-4 h-4" /> ตั้งค่าวันเวลาเริ่มต้น
                  </h4>

                  {cloneForm.type === "PACKAGE" ? (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-2">
                          วันที่เริ่ม
                        </label>
                        <input
                          type="date"
                          className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-bold"
                          value={cloneForm.startDate}
                          onChange={(e) =>
                            setCloneForm({
                              ...cloneForm,
                              startDate: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-2">
                          วันที่จบ
                        </label>
                        <input
                          type="date"
                          className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-bold"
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
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-2">
                          เวลาเริ่ม
                        </label>
                        <input
                          type="time"
                          className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-bold"
                          value={cloneForm.startTime}
                          onChange={(e) =>
                            setCloneForm({
                              ...cloneForm,
                              startTime: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-2">
                          เวลาจบ
                        </label>
                        <input
                          type="time"
                          className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-bold"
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
              </div>

              <div className="bg-purple-50 rounded-2xl p-4 border border-purple-100 flex gap-3">
                <AlertCircle className="w-5 h-5 text-purple-500 flex-shrink-0" />
                <p className="text-xs text-purple-700 font-medium">
                  ระบบจะคัดลอกข้อมูลส่วนอื่นๆ เช่น รูปภาพ และไฮไลท์
                  มาจากทัวร์ต้นฉบับให้โดยอัตโนมัติ
                </p>
              </div>
            </div>

            <div className="p-8 bg-slate-50 border-t border-slate-100 flex gap-4">
              <button
                onClick={() => setCloneModalFor(null)}
                className="flex-1 py-4 bg-white border border-slate-200 text-slate-400 font-bold rounded-2xl hover:bg-slate-100 hover:text-slate-600 transition-all uppercase tracking-widest text-[10px]"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => {
                  cloneWithDataMutation.mutate({
                    id: cloneModalFor.id,
                    payload: cloneForm
                  });
                }}
                disabled={cloneWithDataMutation.isPending}
                className="flex-[2] py-4 bg-purple-600 text-white font-black rounded-2xl hover:bg-purple-700 transition-all shadow-xl shadow-purple-600/20 active:scale-95 disabled:opacity-50 uppercase tracking-widest text-xs flex items-center justify-center gap-2"
              >
                {cloneWithDataMutation.isPending ? <Loader2 className="animate-spin" /> : "ยืนยันการโคลนทัวร์"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
