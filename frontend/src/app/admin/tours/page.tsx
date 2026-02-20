"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/admin.api";
import { Loader2, Plus, AlertCircle, CalendarX2, Trash2 } from "lucide-react";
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
      toast.success("Tour soft-deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["admin", "tours"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) =>
      toast.error(err.response?.data?.message || "Failed to delete tour"),
  });

  const startMassCancel = async () => {
    if (!selectedSchedule || !cancelReason)
      return toast.error("Please provide a reason.");

    try {
      setCancelStatus("STARTING");
      setCancelProgress(0);
      await adminApi.massCancelSchedule(selectedSchedule.id, cancelReason);

      // SSE connection to stream progress
      const eventSource = new EventSource(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api"}/schedules/${selectedSchedule.id}/cancel-progress`,
      );

      eventSource.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data?.data) {
          setCancelProgress(data.data.progress);
          setCancelStatus(data.data.state);

          if (data.data.state === "completed" || data.data.progress >= 100) {
            eventSource.close();
            toast.success("Mass Cancellation Completed!");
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
        err.response?.data?.message || "Failed to start cancellation",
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
            Tours & Schedules
          </h1>
          <p className="text-slate-500 mt-1">
            Manage active tours and control schedule bookings.
          </p>
        </div>
        <Link
          href="/admin/tours/create"
          className="flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-lg transition-colors"
        >
          <Plus className="w-5 h-5" /> New Tour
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
              No active tours found.
            </p>
            <p className="text-sm">
              Click &quot;New Tour&quot; to create your first package.
            </p>
          </div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Tour details</th>
                <th className="px-6 py-4">Status & Stats</th>
                <th className="px-6 py-4">Upcoming Schedules</th>
                <th className="px-6 py-4 text-right">Actions</th>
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
                        {tour.type} • ฿{tour.price}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-col">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded w-fit ${tour.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                      >
                        {tour.isActive ? "ACTIVE" : "INACTIVE"}
                      </span>
                      <span className="text-xs text-slate-500 mt-2">
                        Max {tour.maxPeople} Pax per booking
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
                                ).toLocaleDateString()}
                              </p>
                              <p className="text-xs text-slate-500">
                                {schedule.bookedSeats} / {schedule.maxSeats}{" "}
                                Booked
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
                                  title="Mass Cancel & Refund"
                                >
                                  <CalendarX2 className="w-4 h-4" />
                                </button>
                              )}
                            {schedule.status === "CANCELLED" && (
                              <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">
                                CANCELLED
                              </span>
                            )}
                          </div>
                        ))
                      ) : (
                        <span className="text-slate-400 italic text-xs">
                          No active schedules
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <button
                      onClick={() => {
                        if (
                          confirm(
                            `Are you sure you want to soft delete "${tour.name}"?`,
                          )
                        ) {
                          softDeleteMutation.mutate(tour.id);
                        }
                      }}
                      disabled={softDeleteMutation.isPending}
                      className="p-2 text-slate-400 hover:text-red-600 transition-colors disabled:opacity-50"
                      title="Soft Delete"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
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
                Mass Cancellation Setup
              </h3>
            </div>
            <div className="p-6 bg-slate-50">
              <p className="text-sm text-slate-600 mb-4">
                You are about to permanently cancel the schedule for{" "}
                <strong>{selectedSchedule.tourName}</strong> on{" "}
                <strong>
                  {new Date(selectedSchedule.startDate).toLocaleDateString()}
                </strong>
                . This will automatically trigger full refunds for{" "}
                {selectedSchedule.bookedSeats} booked passengers via the
                background engine.
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Reason for Cancellation
                  </label>
                  <input
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:outline-none"
                    placeholder="e.g. Extreme weather conditions"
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
                        Cancellation Engine Status
                      </span>
                      <span className="text-xs font-semibold px-2 py-1 rounded bg-slate-100 uppercase">
                        {cancelStatus}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-red-500 h-2.5 rounded-full transition-all duration-300 ease-out"
                        style={{ width: `${cancelProgress || 0}%` }}
                      ></div>
                    </div>
                    <p className="text-right text-xs text-slate-500 mt-1">
                      {cancelProgress || 0}% Complete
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
                Close
              </button>
              {cancelStatus === null && (
                <button
                  onClick={startMassCancel}
                  disabled={!cancelReason}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 shadow-md shadow-red-500/20"
                >
                  Start Mass Cancel
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
