"use client";

import { useState, useRef } from "react";
import {
  Upload,
  CheckCircle2,
  Loader2,
  AlertCircle,
  FileImage,
  X,
} from "lucide-react";
import api from "@/lib/api";
import toast from "react-hot-toast";

interface BookingInfo {
  id: string;
  bookingCode: string;
  netPrice: number | string;
  status: string;
  paymentStatus: string;
  version: number;
}

export default function PaymentUpload({ booking }: { booking: BookingInfo }) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(
    booking.paymentStatus === "PENDING_VERIFICATION",
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── File Validation ──
  const ALLOWED_TYPES = ["image/jpeg", "image/png", "application/pdf"];
  const MAX_SIZE_MB = 5;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    // MIME type check
    if (!ALLOWED_TYPES.includes(selected.type)) {
      toast.error("รองรับเฉพาะไฟล์ JPG, PNG หรือ PDF เท่านั้น");
      return;
    }

    // Size check (5MB)
    if (selected.size > MAX_SIZE_MB * 1024 * 1024) {
      toast.error(`ไฟล์ต้องมีขนาดไม่เกิน ${MAX_SIZE_MB}MB`);
      return;
    }

    setFile(selected);

    // Preview for images
    if (selected.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(selected);
    } else {
      setPreview(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return toast.error("กรุณาเลือกไฟล์สลิป");

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("slip", file);
      formData.append("version", String(booking.version || 0));

      await api.post(`/bookings/${booking.id}/payment`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success("อัปโหลดสลิปสำเร็จ! รอแอดมินตรวจสอบ");
      setUploaded(true);
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "อัปโหลดไม่สำเร็จ กรุณาลองอีกครั้ง",
      );
    } finally {
      setUploading(false);
    }
  };

  // ── Already Paid ──
  if (booking.paymentStatus === "PAID" || booking.status === "CONFIRMED") {
    return (
      <div className="max-w-md mx-auto text-center py-12">
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10 text-emerald-500" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">
          ชำระเงินเรียบร้อยแล้ว ✅
        </h2>
        <p className="text-slate-500">
          รหัสการจอง:{" "}
          <span className="font-bold text-slate-800">
            {booking.bookingCode}
          </span>
        </p>
      </div>
    );
  }

  // ── Already Uploaded (Pending Verification) ──
  if (uploaded) {
    return (
      <div className="max-w-md mx-auto text-center py-12">
        <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="w-10 h-10 text-amber-500" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">
          รอแอดมินตรวจสอบ ⏳
        </h2>
        <p className="text-slate-500">สลิปของคุณได้รับการอัปโหลดแล้ว</p>
        <p className="text-slate-400 text-sm mt-2">
          รหัสการจอง: <span className="font-bold">{booking.bookingCode}</span>
        </p>
        <p className="text-xs text-slate-400 mt-4">
          แอดมินจะตรวจสอบและอัปเดตสถานะให้ภายใน 1-2 ชั่วโมง
        </p>
      </div>
    );
  }

  // ── Upload Form ──
  return (
    <div className="max-w-md mx-auto space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">ชำระเงิน</h2>
        <p className="text-slate-500">
          รหัสการจอง:{" "}
          <span className="font-bold text-slate-800">
            {booking.bookingCode}
          </span>
        </p>
      </div>

      {/* Price Card */}
      <div className="bg-gradient-to-br from-teal-500 to-teal-600 p-6 rounded-2xl text-white text-center shadow-lg">
        <p className="text-sm opacity-80">ยอดที่ต้องชำระ</p>
        <p className="text-4xl font-black mt-1">
          ฿{Number(booking.netPrice).toLocaleString()}
        </p>
        <p className="text-xs opacity-60 mt-2">
          โอนเงินแล้วอัปโหลดสลิปด้านล่าง
        </p>
      </div>

      {/* Bank Info */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
        <h3 className="font-bold text-slate-800">ข้อมูลการโอนเงิน</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">ธนาคาร</span>
            <span className="font-bold text-slate-800">กสิกรไทย (KBank)</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">ชื่อบัญชี</span>
            <span className="font-bold text-slate-800">บจก. ทัวร์ไทยฮับ</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">เลขที่บัญชี</span>
            <span className="font-bold text-slate-800 font-mono">
              xxx-x-xxxxx-x
            </span>
          </div>
        </div>
      </div>

      {/* Upload Area */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
          file
            ? "border-teal-300 bg-teal-50/50"
            : "border-slate-200 hover:border-teal-400 hover:bg-teal-50/30"
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          accept="image/jpeg,image/png,application/pdf"
          className="hidden"
        />

        {preview ? (
          <div className="relative">
            <img
              src={preview}
              alt="สลิป"
              className="max-h-48 mx-auto rounded-lg shadow"
            />
            <button
              onClick={(e) => {
                e.stopPropagation();
                setFile(null);
                setPreview(null);
              }}
              className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : file ? (
          <div className="flex items-center justify-center gap-3">
            <FileImage className="w-8 h-8 text-teal-500" />
            <div className="text-left">
              <p className="font-bold text-slate-800 text-sm">{file.name}</p>
              <p className="text-xs text-slate-400">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          </div>
        ) : (
          <>
            <Upload className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="font-bold text-slate-600">
              คลิกเพื่ออัปโหลดสลิปการโอนเงิน
            </p>
            <p className="text-xs text-slate-400 mt-1">
              รองรับ JPG, PNG, PDF (ไม่เกิน 5MB)
            </p>
          </>
        )}
      </div>

      {/* Submit Button */}
      <button
        onClick={handleUpload}
        disabled={!file || uploading}
        className="w-full py-4 bg-teal-600 text-white font-bold rounded-2xl hover:bg-teal-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-teal-600/20"
      >
        {uploading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            กำลังอัปโหลด...
          </>
        ) : (
          <>
            <Upload className="w-5 h-5" />
            ส่งสลิปการชำระเงิน
          </>
        )}
      </button>
    </div>
  );
}
