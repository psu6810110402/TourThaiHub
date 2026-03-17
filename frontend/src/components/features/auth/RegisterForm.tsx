"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authApi, API_BASE_URL } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { User, ArrowRight, Mail, Lock as LockIcon, Eye, EyeOff, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export function RegisterForm() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [tosAccepted, setTosAccepted] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);

  const handleGoogleLogin = () => {
    window.location.href = `${API_BASE_URL}/auth/google`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("รหัสผ่านไม่ตรงกัน");
      return;
    }

    if (!tosAccepted) {
      setError("กรุณายอมรับข้อกำหนดและเงื่อนไข");
      return;
    }

    setIsLoading(true);
    try {
      const response = await authApi.register({
        email: email.trim(),
        password,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      });
      
      setUser(response.user);
      router.push("/");
      router.refresh();
    } catch (err: any) {
      setError(err.response?.data?.message || "การสมัครสมาชิกล้มเหลว");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 sm:p-8 bg-white/80 backdrop-blur-xl rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/20">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-8"
      >
        <div className="w-12 h-12 bg-teal-50 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-sm border border-teal-100/50">
          <User className="w-6 h-6 text-teal-600" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 mb-1">
          เข้าร่วม TourThaiHub
        </h2>
        <p className="text-xs text-slate-500 font-medium">
          เข้าร่วม TourThaiHub เพื่อค้นหาทริปที่คุณใฝ่ฝัน
        </p>
      </motion.div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-red-50 text-red-600 p-3 rounded-xl text-sm font-medium flex items-center gap-3 border border-red-100/50"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0"></div>
            <span data-testid="register-error">{error}</span>
          </motion.div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">ชื่อ</label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="block w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-sm bg-slate-50/50 focus:bg-white"
              placeholder="สมชาย"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">นามสกุล</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="block w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-sm bg-slate-50/50 focus:bg-white"
              placeholder="ใจดี"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">อีเมล</label>
          <div className="relative group">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-teal-500 transition-colors" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="block w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-sm bg-slate-50/50 focus:bg-white"
              placeholder="john@example.com"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">รหัสผ่าน</label>
          <div className="relative group">
            <LockIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-teal-500 transition-colors" />
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              data-testid="register-password"
              className="block w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-sm bg-slate-50/50 focus:bg-white"
              placeholder="ตัวพิมพ์ใหญ่ + เล็ก + อักขระพิเศษ (8+)"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-teal-600 transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">ยืนยันรหัสผ่าน</label>
          <div className="relative group">
            <LockIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-teal-500 transition-colors" />
            <input
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              data-testid="register-confirm-password"
              className="block w-full pl-10 pr-10 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-sm bg-slate-50/50 focus:bg-white"
              placeholder="กรอกรหัสผ่านอีกครั้ง"
              required
            />
          </div>
        </div>

        <div className="flex items-start gap-2 pt-1">
          <input
            id="tos"
            type="checkbox"
            checked={tosAccepted}
            onChange={(e) => setTosAccepted(e.target.checked)}
            data-testid="register-tos"
            className="mt-0.5 w-3.5 h-3.5 text-slate-900 border-slate-300 rounded focus:ring-teal-500/30 accent-slate-900"
          />
          <label htmlFor="tos" className="text-xs text-slate-600 select-none cursor-pointer">
            ฉันยอมรับ{" "}
            <Link href="/terms" className="text-teal-600 font-bold hover:underline underline-offset-4">
              ข้อกำหนดและเงื่อนไข
            </Link>
          </label>
        </div>

        <motion.button
          type="submit"
          disabled={isLoading}
          data-testid="register-submit"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          className="w-full py-2.5 rounded-xl text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-teal-400" />
              กำลังสมัครสมาชิก...
            </>
          ) : (
            <>
              สมัครสมาชิก
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </>
          )}
        </motion.button>

        <div className="relative flex items-center py-2">
          <div className="flex-grow border-t border-slate-100"></div>
          <span className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">หรือ</span>
          <div className="flex-grow border-t border-slate-100"></div>
        </div>

        <motion.button
          type="button"
          onClick={handleGoogleLogin}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          className="w-full flex justify-center items-center gap-3 py-2.5 px-4 rounded-xl text-sm font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-all"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
          </svg>
          Google
        </motion.button>

        <p className="text-center text-xs text-slate-500 font-medium pt-2">
          มีบัญชีอยู่แล้ว?{" "}
          <Link href="/login" className="text-teal-600 font-bold hover:text-teal-700 transition-colors hover:underline underline-offset-4">
            เข้าสู่ระบบ
          </Link>
        </p>
      </form>
    </div>
  );
}
