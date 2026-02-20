"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { Mail, Lock, User, Loader2, AlertCircle } from "lucide-react";

export function RegisterForm() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [tosAccepted, setTosAccepted] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);
  const setToken = useAuthStore((state) => state.setToken);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // 1. Validate Terms of Service
    if (!tosAccepted) {
      setError("กรุณายอมรับข้อกำหนดและเงื่อนไขการใช้งานก่อนสมัครสมาชิก");
      return;
    }

    // 2. Validate passwords match
    if (password !== confirmPassword) {
      setError("รหัสผ่านไม่ตรงกัน กรุณาตรวจสอบอีกครั้ง");
      return;
    }

    // 3. Request API
    setIsLoading(true);
    try {
      const response = await api.post("/auth/register", {
        firstName,
        lastName,
        email,
        password,
      });

      const { user, access_token } = response.data;

      // Log the user in immediately
      setUser(user);
      setToken(access_token);

      router.push("/");
      router.refresh();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "การสมัครสมาชิกล้มเหลว กรุณาลองใหม่อีกครั้ง",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[540px] mx-auto p-8 lg:p-12">
      <div className="text-center mb-10">
        <h2 className="text-4xl font-extrabold tracking-tight text-gray-900 mb-3">
          สร้างบัญชีผู้ใช้
        </h2>
        <p className="text-base text-gray-500">
          เข้าร่วม TourThaiHub เพื่อค้นหาทริปที่คุณใฝ่ฝัน
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-sm font-medium border border-red-100 flex items-start">
            <AlertCircle className="w-5 h-5 mr-2 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              ชื่อ
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="block w-full pl-12 pr-4 py-3.5 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-[#00A99D] focus:border-transparent transition-all text-base bg-gray-50 focus:bg-white"
                placeholder="สมชาย"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              นามสกุล
            </label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="block w-full px-5 py-3.5 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-[#00A99D] focus:border-transparent transition-all text-base bg-gray-50 focus:bg-white"
              placeholder="ใจดี"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-2">
            อีเมล
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Mail className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="block w-full pl-12 pr-4 py-3.5 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-[#00A99D] focus:border-transparent transition-all text-base bg-gray-50 focus:bg-white"
              placeholder="you@example.com"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-2">
            รหัสผ่าน
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="block w-full pl-12 pr-4 py-3.5 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-[#00A99D] focus:border-transparent transition-all text-base bg-gray-50 focus:bg-white"
              placeholder="อย่างน้อย 6 ตัวอักษร"
              minLength={6}
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-2">
            ยืนยันรหัสผ่าน
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="block w-full pl-12 pr-4 py-3.5 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-[#00A99D] focus:border-transparent transition-all text-base bg-gray-50 focus:bg-white"
              placeholder="กรอกรหัสผ่านอีกครั้ง"
              minLength={6}
              required
            />
          </div>
        </div>

        {/* Terms of Service Checkbox */}
        <div className="flex items-start mt-6">
          <div className="flex items-center flex-shrink-0 mt-0.5">
            <input
              id="tos"
              type="checkbox"
              checked={tosAccepted}
              onChange={(e) => setTosAccepted(e.target.checked)}
              className="w-5 h-5 text-[#00A99D] bg-gray-100 border-gray-300 rounded focus:ring-[#00A99D] focus:ring-2 transition-colors cursor-pointer"
            />
          </div>
          <div className="ml-3 text-sm leading-relaxed">
            <label
              htmlFor="tos"
              className="font-medium text-gray-600 hover:cursor-pointer"
            >
              ฉันยอมรับ{" "}
              <a
                href="/terms"
                className="text-[#00A99D] font-bold hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                ข้อกำหนดและเงื่อนไขการใช้งาน
              </a>{" "}
              และนโยบายความเป็นส่วนตัว
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full mt-8 flex justify-center items-center py-4 px-4 border border-transparent rounded-2xl shadow-sm text-base font-bold text-white bg-[#00A99D] hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" />
              กำลังสร้างบัญชี...
            </>
          ) : (
            "สมัครสมาชิก"
          )}
        </button>

        <p className="text-center text-base text-gray-600 font-medium mt-8 pt-4 border-t border-gray-100">
          มีบัญชีผู้ใช้แล้ว?{" "}
          <Link
            href="/login"
            className="text-[#00A99D] font-bold hover:text-teal-600 transition-colors"
          >
            เข้าสู่ระบบ
          </Link>
        </p>
      </form>
    </div>
  );
}
