"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // ✅ ใช้ isAuthenticated แทน token (token อยู่ใน httpOnly cookie)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrate = useAuthStore((state) => state.hydrate);
  const user = useAuthStore((state) => state.user);
  const isHydrating = useAuthStore((state) => state.isHydrating);
  const router = useRouter();

  // ── Auth Hydration — ตรวจสอบ cookie ตอนเปิดแอป ──
  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (isHydrating) return;

    if (!isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, user, router, isHydrating]);

  if (isHydrating || !isAuthenticated) return null;

  return (
    <>
      <Navbar />
      <main className="flex-1 w-full bg-slate-50/50">{children}</main>
      <Footer />
    </>
  );
}
