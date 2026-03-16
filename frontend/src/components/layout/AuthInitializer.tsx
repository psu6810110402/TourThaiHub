"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";

export function AuthInitializer({ children }: { children: React.ReactNode }) {
  const { hydrate, logout } = useAuthStore();

  useEffect(() => {
    // 🔥 เรียก hydrate() เพียงครั้งเดียวตอนแอปเริ่มต้น (Root Level)
    hydrate();

    // 🔄 Cross-Tab Sync (เมื่อมีการ Login/Logout จาก Tab อื่น)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "auth-storage") {
        const newValue = e.newValue;
        if (!newValue) {
          logout();
        } else {
          try {
            const parsed = JSON.parse(newValue);
            if (!parsed.state?.isAuthenticated) {
               // หากว่า Tab อื่น logout หรือ authentication state เปลี่ยนเป็น false
               // ให้ logout ทันทีเพื่อให้ Tab นี้เปลี่ยนหน้าตามที่ตั้งไว้ (เช่นกลับสู่หน้า login หน้า admin layout จะ redirect ให้)
               // แต่เราจะไม่ trigger `router.push` ตรงนี้ ให้ Layout แต่ละหน้าจัดการ state change เอง
               logout();
            } else {
               // tab อื่น login สำเร็จ
               hydrate();
            }
          } catch (error) {
            console.error(error);
          }
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [hydrate, logout]);

  return <>{children}</>;
}
