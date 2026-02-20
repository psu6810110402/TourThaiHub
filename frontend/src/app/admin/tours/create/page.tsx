"use client";

import TourForm from "@/components/features/admin/TourForm";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function CreateTourPage() {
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
            สร้างทัวร์ใหม่
          </h1>
          <p className="text-slate-500">
            เพิ่มแพ็คเกจทัวร์ใหม่ลงในระบบเพื่อเปิดจอง
          </p>
        </div>
      </div>

      <TourForm />
    </div>
  );
}
