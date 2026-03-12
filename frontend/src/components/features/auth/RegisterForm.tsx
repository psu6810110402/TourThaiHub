"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authApi, API_BASE_URL } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import {
  Mail,
  Lock,
  User,
  Loader2,
  ArrowRight,
  Eye,
  EyeOff,
  Check,
  X,
} from "lucide-react";
import { motion } from "framer-motion";

// ── Password Strength Validation ──
function validatePassword(password: string): string | null {
  if (password.length < 8) {
    return "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร";
  }
  if (!/[A-Z]/.test(password)) {
    return "รหัสผ่านต้องมีตัวพิมพ์ใหญ่อย่างน้อย 1 ตัว";
  }
  if (!/[a-z]/.test(password)) {
    return "รหัสผ่านต้องมีตัวพิมพ์เล็กอย่างน้อย 1 ตัว";
  }
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return "รหัสผ่านต้องมีอักขระพิเศษอย่างน้อย 1 ตัว";
  }
  return null;
}

export function RegisterForm() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [tosAccepted, setTosAccepted] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // 1. Validate Terms of Service
    if (!tosAccepted) {
      setError("กรุณายอมรับข้อกำหนดและเงื่อนไขการใช้งานก่อนสมัครสมาชิก");
      return;
    }

    // 2. Validate password strength
    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    // 3. Validate passwords match
    if (password !== confirmPassword) {
      setError("รหัสผ่านไม่ตรงกัน กรุณาตรวจสอบอีกครั้ง");
      return;
    }

    // 4. Request API
    setIsLoading(true);
    try {
      // ✅ Token ถูกเก็บใน httpOnly cookie อัตโนมัติ
      const response = await authApi.register({
        firstName,
        lastName,
        email,
        password,
      });

      // ✅ เก็บแค่ user data ใน Zustand (ไม่เก็บ token)
      setUser(response.user);

      router.push("/");
      router.refresh();
    } catch (err: unknown) {
      const axiosError = err as { response?: { data?: { message?: string } } };
      setError(
        axiosError.response?.data?.message ||
          "การสมัครสมาชิกล้มเหลว กรุณาลองใหม่อีกครั้ง",
      );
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
        className="text-center mb-10"
      >
        <div className="w-12 h-12 bg-slate-50 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-sm border border-slate-100/50">
          <svg
            className="w-6 h-6 text-slate-800"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
            />
          </svg>
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 mb-1">
          สร้างบัญชีผู้ใช้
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
            className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-medium flex items-center gap-3 border border-red-100/50"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0"></div>
            <span>{error}</span>
          </motion.div>
        )}

        <div className="space-y-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="grid grid-cols-2 gap-4"
          >
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                ชื่อ
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors group-focus-within:text-slate-900">
                  <User className="h-4 w-4 text-slate-400 group-focus-within:text-slate-600 transition-colors" />
                </div>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 transition-all text-sm bg-slate-50/50 focus:bg-white text-slate-900 placeholder:text-slate-400"
                  placeholder="สมชาย"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                นามสกุล
              </label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="block w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 transition-all text-sm bg-slate-50/50 focus:bg-white text-slate-900 placeholder:text-slate-400"
                placeholder="ใจดี"
                required
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              อีเมล
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none transition-colors group-focus-within:text-slate-900">
                <Mail className="h-4 w-4 text-slate-400 group-focus-within:text-slate-600 transition-colors" />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="block w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 transition-all text-sm bg-slate-50/50 focus:bg-white text-slate-900 placeholder:text-slate-400"
                placeholder="john@example.com"
                required
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              รหัสผ่าน
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none transition-colors group-focus-within:text-slate-900">
                <Lock className="h-4 w-4 text-slate-400 group-focus-within:text-slate-600 transition-colors" />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full pl-9 pr-10 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 transition-all text-sm bg-slate-50/50 focus:bg-white text-slate-900 placeholder:text-slate-400"
                placeholder="ตัวพิมพ์ใหญ่ + เล็ก + อักขระพิเศษ (8+)"
                minLength={8}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {/* Password Strength UI */}
            {password.length > 0 ? (
              <div className="mt-2 space-y-1.5 animate-in fade-in duration-300">
                <div className="flex gap-1 h-1 w-full">
                  {[1, 2, 3, 4].map((step) => {
                    const score =
                      (password.length >= 8 ? 1 : 0) +
                      (/[A-Z]/.test(password) ? 1 : 0) +
                      (/[a-z]/.test(password) ? 1 : 0) +
                      (/[!@#$%^&*(),.?":{}|<>]/.test(password) ? 1 : 0);
                    let colorClass = "bg-slate-200";
                    if (score >= step) {
                      if (score === 1) colorClass = "bg-red-500";
                      else if (score === 2) colorClass = "bg-orange-500";
                      else if (score === 3) colorClass = "bg-yellow-500";
                      else if (score === 4) colorClass = "bg-green-500";
                    }
                    return (
                      <div
                        key={step}
                        className={`h-full flex-1 rounded-full transition-colors duration-300 ${colorClass}`}
                      />
                    );
                  })}
                </div>
                <div className="grid grid-cols-2 gap-y-0.5 mt-1">
                  <div className="flex items-center gap-1 text-[10px] sm:text-xs">
                    {password.length >= 8 ? (
                      <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-green-500" />
                    ) : (
                      <X className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-slate-300" />
                    )}
                    <span
                      className={
                        password.length >= 8
                          ? "text-slate-700 font-medium"
                          : "text-slate-400"
                      }
                    >
                      8+ ตัวอักษร
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] sm:text-xs">
                    {/[A-Z]/.test(password) ? (
                      <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-green-500" />
                    ) : (
                      <X className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-slate-300" />
                    )}
                    <span
                      className={
                        /[A-Z]/.test(password)
                          ? "text-slate-700 font-medium"
                          : "text-slate-400"
                      }
                    >
                      พิมพ์ใหญ่อย่างน้อย 1
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] sm:text-xs">
                    {/[a-z]/.test(password) ? (
                      <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-green-500" />
                    ) : (
                      <X className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-slate-300" />
                    )}
                    <span
                      className={
                        /[a-z]/.test(password)
                          ? "text-slate-700 font-medium"
                          : "text-slate-400"
                      }
                    >
                      พิมพ์เล็กอย่างน้อย 1
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] sm:text-xs">
                    {/[!@#$%^&*(),.?":{}|<>]/.test(password) ? (
                      <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-green-500" />
                    ) : (
                      <X className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-slate-300" />
                    )}
                    <span
                      className={
                        /[!@#$%^&*(),.?":{}|<>]/.test(password)
                          ? "text-slate-700 font-medium"
                          : "text-slate-400"
                      }
                    >
                      อักขระพิเศษอย่างน้อย 1
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-[10px] sm:text-xs text-slate-400 mt-1">
                ความปลอดภัยตํ่า: ขาดพิมพ์ใหญ่/เล็ก/อักขระพิเศษ
              </p>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              ยืนยันรหัสผ่าน
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none transition-colors group-focus-within:text-slate-900">
                <Lock className="h-4 w-4 text-slate-400 group-focus-within:text-slate-600 transition-colors" />
              </div>
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="block w-full pl-9 pr-10 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 transition-all text-sm bg-slate-50/50 focus:bg-white text-slate-900 placeholder:text-slate-400"
                placeholder="กรอกรหัสผ่านอีกครั้ง"
                minLength={8}
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                tabIndex={-1}
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </motion.div>
        </div>

        {/* Terms of Service Checkbox */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex items-start pt-1"
        >
          <div className="flex items-center flex-shrink-0 mt-0.5">
            <input
              id="tos"
              type="checkbox"
              checked={tosAccepted}
              onChange={(e) => setTosAccepted(e.target.checked)}
              className="w-3.5 h-3.5 text-slate-900 bg-white border-slate-300 rounded focus:ring-slate-900/30 focus:ring-2 transition-colors cursor-pointer accent-slate-900"
            />
          </div>
          <div className="ml-2 text-xs leading-relaxed">
            <label
              htmlFor="tos"
              className="font-medium text-slate-600 hover:cursor-pointer select-none"
            >
              ฉันยอมรับ{" "}
              <Link
                href="/terms"
                className="text-slate-900 font-bold hover:underline underline-offset-4"
                target="_blank"
              >
                ข้อกำหนดและเงื่อนไข
              </Link>
            </label>
          </div>
        </motion.div>

        <motion.button
          type="submit"
          disabled={isLoading}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          className="w-full flex justify-center items-center gap-2 py-2.5 px-4 rounded-xl shadow-lg shadow-slate-900/20 text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 transition-all disabled:opacity-70 disabled:cursor-not-allowed mt-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="animate-spin h-4 w-4 text-slate-400" />
              กำลังสร้างบัญชี...
            </>
          ) : (
            <>
              สมัครสมาชิก
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </>
          )}
        </motion.button>

        <div className="relative flex items-center py-2">
          <div className="flex-grow border-t border-slate-200"></div>
          <span className="flex-shrink-0 mx-4 text-slate-400 text-xs font-medium">หรือสมัครด้วย</span>
          <div className="flex-grow border-t border-slate-200"></div>
        </div>

        <motion.button
          type="button"
          onClick={() => {
            window.location.href = `${API_BASE_URL}/auth/google`;
          }}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          className="w-full flex justify-center items-center gap-3 py-2.5 px-4 rounded-xl text-sm font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-200 transition-all shadow-sm"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
          </svg>
          Google
        </motion.button>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-center text-xs text-slate-500 font-medium pt-2"
        >
          มีบัญชีอยู่แล้ว?{" "}
          <Link
            href="/login"
            className="text-slate-900 font-bold hover:text-slate-700 transition-colors hover:underline underline-offset-4"
          >
            เข้าสู่ระบบ
          </Link>
        </motion.p>
      </form>
    </div>
  );
}
