"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/lib/admin.api";
import TourForm from "@/components/features/admin/TourForm";
import { Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function EditTourPage() {
  const { id } = useParams();

  const {
    data: tour,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["admin", "tour", id],
    queryFn: () => adminApi.getTourById(id as string),
    enabled: !!id,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/tours"
          className="p-2 hover:bg-slate-100 rounded-full transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-slate-600" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            แก้ไขทัวร์
          </h1>
          <p className="text-slate-500">
            แก้ไขรายละเอียดแพ็คเกจทัวร์ของคุณให้เป็นปัจจุบัน
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-20 text-slate-500">
          <Loader2 className="w-10 h-10 animate-spin text-teal-500 mb-4" />
          <p className="text-lg font-medium">กำลังโหลดข้อมูลทัวร์...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 p-10 rounded-2xl text-center">
          <p className="text-red-600 font-bold text-xl">
            ไม่พบข้อมูลทัวร์นี้ในระบบ
          </p>
          <p className="text-red-400 mt-2">
            กรุณาย้อนกลับไปตรวจสอบรายการทัวร์ใหม่อีกครั้ง
          </p>
          <Link
            href="/admin/tours"
            className="inline-block mt-6 px-6 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition"
          >
            กลับหน้าหลักทัวร์
          </Link>
        </div>
      ) : (
        <TourForm initialData={tour} isEdit={true} />
      )}
    </div>
  );
}
