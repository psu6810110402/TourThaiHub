"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { Mail, Lock, User, Loader2, ArrowRight, AlertCircle, CheckCircle2, XCircle } from "lucide-react";
import { motion } from "framer-motion";

export function RegisterForm() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [tosAccepted, setTosAccepted] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // 💡 State สำหรับเก็บผลการตรวจสอบรหัสผ่าน
  const [passwordCriteria, setPasswordCriteria] = useState({
    length: false,
    number: false,
    upper: false,
    special: false
  });
  const [showCriteria, setShowCriteria] = useState(false);

  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);
  const setToken = useAuthStore((state) => state.setToken);

  // 💡 ฟังก์ชันตรวจสอบเงื่อนไขรหัสผ่าน (ใช้ตอน Submit และตอนพิมพ์เสร็จ)
  const checkPasswordCriteria = (pass: string) => {
    const criteria = {
      length: pass.length >= 8 && pass.length <= 16, // ยาว 8-16
      number: /\d/.test(pass), // มีตัวเลข
      upper: /[A-Z]/.test(pass), // มีตัวอักษรใหญ่
      special: /[!@#$%^&*(),.?":{}|<>]/.test(pass) // มีอักขระพิเศษ
    };
    setPasswordCriteria(criteria);
    return criteria;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // 1. Validate Terms of Service
    if (!tosAccepted) {
      setError("กรุณายอมรับข้อกำหนดและเงื่อนไขการใช้งานก่อนสมัครสมาชิก");
      return;
    }

    // 2. Validate password requirements
    const criteria = checkPasswordCriteria(password);
    const allCriteriaMet = Object.values(criteria).every(Boolean);

    if (!allCriteriaMet) {
      setError("รหัสผ่านไม่ตรงตามเงื่อนไขที่กำหนด กรุณาตรวจสอบรายการด้านล่าง");
      setShowCriteria(true); // โชว์เงื่อนไขถ้าไม่ผ่าน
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

  // 💡 ฟังก์ชันตรวจสอบเงื่อนไขเมื่อพิมพ์เสร็จ (Blur)
  const handlePasswordBlur = () => {
    if (password.length > 0) {
      checkPasswordCriteria(password);
      setShowCriteria(true);
    }
  };

  // 💡 คอมโพเนนต์แสดงรายการตรวจสอบ
  const CriteriaItem = ({ met, text }: { met: boolean; text: string }) => (
    <div className={`flex items-center gap-2 text-sm ${met ? "text-emerald-700" : "text-slate-500"}`}>
      {met ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-slate-400" />}
      <span className={met ? "line-through opacity-70" : ""}>{text}</span>
    </div>
  );

  return (
    <div className="w-full max-w-lg mx-auto p-8 sm:p-10 bg-white/80 backdrop-blur-xl rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/20">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-10"
      >
        <div className="w-16 h-16 bg-slate-50 rounded-2xl mx-auto flex items-center justify-center mb-6 shadow-sm border border-slate-100/50">
          <svg
            className="w-8 h-8 text-slate-800"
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
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">
          สร้างบัญชีผู้ใช้
        </h2>
        <p className="text-sm text-slate-500 font-medium">
          เข้าร่วม TourThaiHub เพื่อค้นหาทริปที่คุณใฝ่ฝัน
        </p>
      </motion.div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-medium flex items-center gap-3 border border-red-100/50"
          >
            <AlertCircle className="h-5 w-5 shrink-0" />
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
                  className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 transition-all text-sm bg-slate-50/50 focus:bg-white text-slate-900 placeholder:text-slate-400"
                  placeholder="สมชาย"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                นามสกุล
              </label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="block w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 transition-all text-sm bg-slate-50/50 focus:bg-white text-slate-900 placeholder:text-slate-400"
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
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              อีเมล
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors group-focus-within:text-slate-900">
                <Mail className="h-4 w-4 text-slate-400 group-focus-within:text-slate-600 transition-colors" />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 transition-all text-sm bg-slate-50/50 focus:bg-white text-slate-900 placeholder:text-slate-400"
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
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              รหัสผ่าน
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors group-focus-within:text-slate-900">
                <Lock className="h-4 w-4 text-slate-400 group-focus-within:text-slate-600 transition-colors" />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={handlePasswordBlur} // 💡 ตรวจสอบเมื่อพิมพ์เสร็จ (Blur)
                className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 transition-all text-sm bg-slate-50/50 focus:bg-white text-slate-900 placeholder:text-slate-400"
                placeholder="พิมพ์รหัสผ่านของคุณ"
                required
              />
            </div>
            {/* 💡 แสดงรายการเช็คลิสต์เมื่อเริ่มพิมพ์ หรือถ้า error */}
            {(showCriteria || password.length > 0) && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2"
              >
                <p className="text-xs font-semibold text-slate-600 mb-2">เงื่อนไขรหัสผ่าน:</p>
                <CriteriaItem met={passwordCriteria.length} text="ความยาว 8-16 ตัวอักษร" />
                <CriteriaItem met={passwordCriteria.number} text="มีตัวเลขอย่างน้อย 1 ตัว" />
                <CriteriaItem met={passwordCriteria.upper} text="มีตัวอักษรพิมพ์ใหญ่ 1 ตัว" />
                <CriteriaItem met={passwordCriteria.special} text="มีอักขระพิเศษ (@, #, !, ฯลฯ)" />
              </motion.div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              ยืนยันรหัสผ่าน
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors group-focus-within:text-slate-900">
                <Lock className="h-4 w-4 text-slate-400 group-focus-within:text-slate-600 transition-colors" />
              </div>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 transition-all text-sm bg-slate-50/50 focus:bg-white text-slate-900 placeholder:text-slate-400"
                placeholder="กรอกรหัสผ่านอีกครั้ง"
                required
              />
            </div>
          </motion.div>
        </div>

        {/* Terms of Service Checkbox */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex items-start pt-2"
        >
          <div className="flex items-center flex-shrink-0 mt-0.5">
            <input
              id="tos"
              type="checkbox"
              checked={tosAccepted}
              onChange={(e) => setTosAccepted(e.target.checked)}
              className="w-4 h-4 text-slate-900 bg-white border-slate-300 rounded focus:ring-slate-900/30 focus:ring-2 transition-colors cursor-pointer accent-slate-900"
            />
          </div>
          <div className="ml-3 text-sm leading-relaxed">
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
                ข้อกำหนดและเงื่อนไขการใช้งาน
              </Link>{" "}
              และนโยบายความเป็นส่วนตัว
            </label>
          </div>
        </motion.div>

        <motion.button
          type="submit"
          disabled={isLoading}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          className="w-full flex justify-center items-center gap-2 py-3.5 px-4 rounded-xl shadow-lg shadow-slate-900/20 text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 transition-all disabled:opacity-70 disabled:cursor-not-allowed mt-4"
        >
          {isLoading ? (
            <>
              <Loader2 className="animate-spin h-5 w-5 text-slate-400" />
              กำลังสร้างบัญชี...
            </>
          ) : (
            <>
              สมัครสมาชิก
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </>
          )}
        </motion.button>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-center text-sm text-slate-500 font-medium pt-4"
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