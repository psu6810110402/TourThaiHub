"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { usersApi } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { Loader2 } from "lucide-react";

export default function LoginSuccessPage() {
    const router = useRouter();
    const setUser = useAuthStore((state) => state.setUser);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let isMounted = true;

        const fetchUserProfile = async () => {
            try {
                // The backend has successfully authenticated Google SSO and set an HTTP-Only cookie.
                // We now fetch the user profile using this cookie.
                const response = await usersApi.getMe();

                if (isMounted) {
                    // Update global auth state
                    setUser(response.data);

                    // Redirect based on role
                    if (response.data.role === "ADMIN") {
                        router.push("/admin/dashboard");
                    } else {
                        router.push("/");
                    }
                    router.refresh();
                }
            } catch (err) {
                if (isMounted) {
                    console.error("Failed to fetch user profile after Google SSO:", err);
                    setError("เกิดข้อผิดพลาดในการเข้าสู่ระบบด้วย Google กรุณาลองใหม่อีกครั้ง");

                    // Redirect back to login after a short delay
                    setTimeout(() => {
                        router.push("/login");
                    }, 3000);
                }
            }
        };

        fetchUserProfile();

        return () => {
            isMounted = false;
        };
    }, [router, setUser]);

    // Loading UI
    return (
        <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-50 font-sans p-4">
            <div className="bg-white p-8 rounded-3xl shadow-lg shadow-teal-900/5 max-w-sm w-full text-center border border-slate-100">
                {error ? (
                    <div className="space-y-4">
                        <div className="w-16 h-16 mx-auto bg-red-50 rounded-full flex items-center justify-center">
                            <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </div>
                        <h2 className="text-xl font-bold text-slate-800">เข้าสู่ระบบไม่สำเร็จ</h2>
                        <p className="text-sm text-slate-500">{error}</p>
                        <p className="text-xs text-slate-400 mt-4">กำลังกลับไปหน้าเข้าสู่ระบบ...</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="w-16 h-16 mx-auto bg-teal-50 rounded-full flex items-center justify-center">
                            <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-800">กำลังเข้าสู่ระบบ...</h2>
                            <p className="text-sm text-slate-500 mt-2">โปรดรอสักครู่ ระบบกำลังดึงข้อมูลบัญชีของคุณ</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
