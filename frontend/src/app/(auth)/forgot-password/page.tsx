"use client";

import { useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import {
  Mail,
  ArrowRight,
  Loader2,
  CheckCircle2,
  Lock as LockIcon,
} from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      await api.post("/auth/forgot-password", { email });
      setIsSubmitted(true);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(
        err.response?.data?.message || "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-slate-50 items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* Back to Login */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center">
          <Link
            href="/login"
            className="flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 mr-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            กลับไปหน้าเข้าสู่ระบบ
          </Link>
        </div>

        <div className="p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-teal-50 text-[#00A99D] mb-4">
              <LockIcon className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              ลืมรหัสผ่าน?
            </h2>
            <p className="text-gray-500">
              ไม่ต้องกังวล กรอกอีเมลของคุณด้านล่าง
              แล้วเราจะส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ไปให้คุณ
            </p>
          </div>

          {isSubmitted ? (
            <div className="text-center py-6">
              <div className="flex justify-center mb-4">
                <CheckCircle2 className="w-16 h-16 text-green-500" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                ตรวจสอบอีเมลของคุณ
              </h3>
              <p className="text-gray-500 mb-6">
                เราได้ส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ไปที่{" "}
                <span className="font-semibold text-gray-900">{email}</span>{" "}
                แล้ว
              </p>
              <button
                onClick={() => setIsSubmitted(false)}
                className="text-[#00A99D] font-semibold hover:text-teal-600 transition-colors"
              >
                ลองอีเมลอื่น
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-medium border border-red-100">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  อีเมลที่ใช้สมัครสมาชิก
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#00A99D] focus:border-transparent transition-all sm:text-sm bg-gray-50 focus:bg-white"
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || !email}
                className="w-full flex justify-center items-center py-3.5 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-[#00A99D] hover:bg-teal-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-all disabled:opacity-70 disabled:cursor-not-allowed group"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" />
                    กำลังส่ง...
                  </>
                ) : (
                  <>
                    ส่งลิงก์ตั้งรหัสผ่านใหม่
                    <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
