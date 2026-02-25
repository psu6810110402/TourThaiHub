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
} from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

export default function AdminToursPage() {
  const queryClient = useQueryClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [selectedSchedule, setSelectedSchedule] = useState<any | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelProgress, setCancelProgress] = useState<number | null>(null);
  const [cancelStatus, setCancelStatus] = useState<string | null>(null);

  const { data: tours, isLoading } = useQuery({
    queryKey: ["admin", "tours"],
    queryFn: () => adminApi.getTours(),
  });

  const softDeleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.softDeleteTour(id),
    onSuccess: () => {
      toast.success("ลบข้อมูลทัวร์เรียบร้อยแล้ว");
      queryClient.invalidateQueries({ queryKey: ["admin", "tours"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) =>
      toast.error(err.response?.data?.message || "ไม่สามารถลบข้อมูลทัวร์ได้"),
  });

  const startMassCancel = async () => {
    if (!selectedSchedule || !cancelReason)
      return toast.error("กรุณาระบุเหตุผลในการยกเลิก");

    try {
      setCancelStatus("STARTING");
      setCancelProgress(0);
      await adminApi.massCancelSchedule(selectedSchedule.id, cancelReason);

      // SSE connection to stream progress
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
              queryClient.invalidateQueries({ queryKey: ["admin", "kpis"] });
            }, 2000);
          }
        }
      };

      eventSource.onerror = (err) => {
        console.error("SSE Error:", err);
        eventSource.close();
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "ไม่สามารถเริ่มกระบวนการยกเลิกได้",
      );
      setCancelStatus(null);
      setCancelProgress(null);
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
            จัดการข้อมูลทัวร์และควบคุมการจองในแต่ละรอบ
          </p>
        </div>
        <Link
          href="/admin/tours/create"
          className="flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-lg transition-colors"
        >
          <Plus className="w-5 h-5" /> เพิ่มทัวร์ใหม่
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden min-h-[400px]">
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-teal-500" />
          </div>
        ) : tours?.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-slate-500">
            <AlertCircle className="w-12 h-12 mb-4 text-slate-300" />
            <p className="font-medium text-lg text-slate-600">
              ไม่พบข้อมูลทัวร์
            </p>
            <p className="text-sm">
              คลิก &quot;เพิ่มทัวร์ใหม่&quot; เพื่อเริ่มต้นสร้างแพ็คเกจของคุณ
            </p>
          </div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">รายละเอียดทัวร์</th>
                <th className="px-6 py-4">สถานะและสถิติ</th>
                <th className="px-6 py-4">รอบการเดินทาง</th>
                <th className="px-6 py-4 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {tours?.map((tour: any) => (
                <tr
                  key={tour.id}
                  className="hover:bg-slate-50/50 transition-colors align-top"
                >
                  <td className="px-6 py-5">
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-900 text-base">
                        {tour.name}
                      </span>
                      <span className="text-slate-500 line-clamp-1 max-w-[250px] mt-1">
                        {tour.location}
                      </span>
                      <span className="inline-flex items-center mt-2 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800 w-fit">
                        {tour.type} • ฿{tour.price.toLocaleString()}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-col">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded w-fit ${tour.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                      >
                        {tour.isActive ? "ใช้งานอยู่" : "ปิดใช้งาน"}
                      </span>
                      <span className="text-xs text-slate-500 mt-2">
                        สูงสุด {tour.maxPeople} ท่านต่อการจอง
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-col gap-2">
                      {tour.schedules?.length > 0 ? (
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        tour.schedules.map((schedule: any) => (
                          <div
                            key={schedule.id}
                            className="flex justify-between items-center bg-slate-50 p-2 rounded border border-slate-100"
                          >
                            <div>
                              <p className="font-medium text-slate-800">
                                {new Date(
                                  schedule.startDate,
                                ).toLocaleDateString("th-TH")}
                              </p>
                              <p className="text-xs text-slate-500">
                                จองแล้ว {schedule.bookedSeats} /{" "}
                                {schedule.maxSeats} ที่นั่ง
                              </p>
                            </div>
                            {schedule.status === "AVAILABLE" &&
                              schedule.bookedSeats > 0 && (
                                <button
                                  onClick={() =>
                                    setSelectedSchedule({
                                      ...schedule,
                                      tourName: tour.name,
                                    })
                                  }
                                  className="px-2 py-1 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-medium rounded transition border border-red-200"
                                  title="ยกเลิกกลุ่มและคืนเงิน"
                                >
                                  <CalendarX2 className="w-4 h-4" />
                                </button>
                              )}
                            {schedule.status === "CANCELLED" && (
                              <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">
                                ยกเลิกแล้ว
                              </span>
                            )}
                          </div>
                        ))
                      ) : (
                        <span className="text-slate-400 italic text-xs">
                          ไม่มีรอบการเดินทาง
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/admin/tours/edit/${tour.id}`}
                        className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                        title="แก้ไขข้อมูล"
                      >
                        <Pencil className="w-5 h-5" />
                      </Link>
                      <button
                        onClick={() => {
                          if (
                            confirm(
                              `คุณแน่ใจหรือไม่ว่าต้องการลบทัวร์ "${tour.name}"?`,
                            )
                          ) {
                            softDeleteMutation.mutate(tour.id);
                          }
                        }}
                        disabled={softDeleteMutation.isPending}
                        className="p-2 text-slate-400 hover:text-red-600 transition-colors disabled:opacity-50"
                        title="ลบข้อมูล"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Mass Cancellation Modal */}
      {selectedSchedule && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <AlertCircle className="w-6 h-6 text-red-500" />
                ตั้งค่าการยกเลิกกลุ่ม
              </h3>
            </div>
            <div className="p-6 bg-slate-50">
              <p className="text-sm text-slate-600 mb-4">
                คุณกำลังจะยกเลิกรอบการเดินทางของ{" "}
                <strong>{selectedSchedule.tourName}</strong> ในวันที่{" "}
                <strong>
                  {new Date(selectedSchedule.startDate).toLocaleDateString(
                    "th-TH",
                  )}
                </strong>
                . ระบบจะทำการคืนเงินเต็มจำนวนโดยอัตโนมัติให้กับผู้จองทั้ง{" "}
                {selectedSchedule.bookedSeats} ท่านผ่านระบบจัดการเบื้องหลัง
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    เหตุผลในการยกเลิก
                  </label>
                  <input
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:outline-none"
                    placeholder="เช่น สภาพอากาศรุนแรง"
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    disabled={cancelStatus !== null}
                  />
                </div>

                {/* Progress Visualizer */}
                {cancelStatus !== null && (
                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mt-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-bold text-slate-700">
                        สถานะระบบการยกเลิก
                      </span>
                      <span className="text-xs font-semibold px-2 py-1 rounded bg-slate-100 uppercase">
                        {cancelStatus === "STARTING"
                          ? "กำลังเริ่มต้น"
                          : cancelStatus}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-red-500 h-2.5 rounded-full transition-all duration-300 ease-out"
                        style={{ width: `${cancelProgress || 0}%` }}
                      ></div>
                    </div>
                    <p className="text-right text-xs text-slate-500 mt-1">
                      เสร็จสิ้น {cancelProgress || 0}%
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 flex justify-end gap-3 bg-white">
              <button
                onClick={() => {
                  if (cancelStatus === null || cancelStatus === "completed") {
                    setSelectedSchedule(null);
                    setCancelReason("");
                    setCancelStatus(null);
                    setCancelProgress(null);
                  }
                }}
                disabled={cancelStatus !== null && cancelStatus !== "completed"}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition-colors disabled:opacity-50"
              >
                ปิดหน้าต่าง
              </button>
              {cancelStatus === null && (
                <button
                  onClick={startMassCancel}
                  disabled={!cancelReason}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 shadow-md shadow-red-500/20"
                >
                  เริ่มการยกเลิกกลุ่ม
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
