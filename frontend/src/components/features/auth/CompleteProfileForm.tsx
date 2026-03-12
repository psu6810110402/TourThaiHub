"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authApi } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { User, Phone, Loader2, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function CompleteProfileForm() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const regToken = searchParams.get("regToken");
  const setUser = useAuthStore((state) => state.setUser);
  const user = useAuthStore((state) => state.user);

  // If no token and not already logged in as incomplete, redirect to login
  // Also pre-fill values from user store if available
  useEffect(() => {
    if (!regToken && (!user || user.status !== "INCOMPLETE")) {
      router.push("/login");
    }

    if (user) {
      if (user.firstName && !firstName) setFirstName(user.firstName);
      if (user.lastName && !lastName) setLastName(user.lastName);
    }
  }, [regToken, user, router, firstName, lastName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regToken) {
      setError("ไม่พบรหัสการยืนยันตัวตน กรุณาลองเข้าสู่ระบบใหม่อีกครั้ง");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await authApi.completeProfile(
        { 
          firstName: firstName.trim(),
          lastName: lastName.trim(), 
          phone: phone.trim() 
        }, 
        regToken
      );

      // ✅ Update user status to ACTIVE in store
      setUser(response.user);

      // Redirect to home or success page
      router.push("/");
      router.refresh();
    } catch (err: unknown) {
      const axiosError = err as { response?: { data?: { message?: string } } };
      setError(
        axiosError.response?.data?.message ||
        "การบันทึกข้อมูลล้มเหลว กรุณาตรวจสอบข้อมูลและลองใหม่อีกครั้ง"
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
        className="text-center mb-8"
      >
        <div className="w-12 h-12 bg-teal-50 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-sm border border-teal-100/50">
          <User className="w-6 h-6 text-teal-600" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 mb-1">
          ยินดีต้อนรับสู่ TourThaiHub!
        </h2>
        <p className="text-xs text-slate-500 font-medium px-4">
          อีกเพียงก้าวเดียว! กรุณาระบุเบอร์โทรศัพท์เพื่อเริ่มใช้งานระบบครับ
        </p>
      </motion.div>

      <form onSubmit={handleSubmit} className="space-y-5">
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
          <div className="grid grid-cols-2 gap-4">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ชื่อ
              </label>
              <div className="relative group">
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="block w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-sm bg-slate-50/50 focus:bg-white text-slate-900 placeholder:text-slate-400"
                  placeholder="สมชาย"
                  required
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
            >
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                นามสกุล
              </label>
              <div className="relative group">
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="block w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-sm bg-slate-50/50 focus:bg-white text-slate-900 placeholder:text-slate-400"
                  placeholder="ใจดี"
                  required
                />
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              เบอร์โทรศัพท์
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Phone className="h-4 w-4 text-slate-400 group-focus-within:text-teal-500 transition-colors" />
              </div>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="block w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800 transition-all text-sm bg-slate-50/50 focus:bg-white text-slate-900 placeholder:text-slate-400"
                placeholder="0812345678"
                required
              />
            </div>
          </motion.div>
        </div>

        <motion.button
          type="submit"
          disabled={isLoading}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          className="w-full flex justify-center items-center gap-2 py-2.5 px-4 rounded-xl shadow-lg shadow-teal-900/10 text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-all disabled:opacity-70 disabled:cursor-not-allowed mt-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="animate-spin h-4 w-4 text-teal-400" />
              กำลังบันทึกข้อมูล...
            </>
          ) : (
            <>
              ยืนยันข้อมูลและเริ่มใช้งาน
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </>
          )}
        </motion.button>
      </form>
    </div>
  );
}
