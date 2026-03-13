"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import PaymentUpload from "../../../../components/features/booking/PaymentUpload";
import { Loader2 } from "lucide-react";
import api from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";

export default function PaymentPage() {
  const params = useParams();
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    const fetchBooking = async () => {
      try {
        const response = await api.get(`/bookings/${params.id}`);
        setBooking(response.data);
      } catch (err: any) {
        if (err.response?.status === 404) {
          setError("ไม่พบข้อมูลการจอง");
        } else if (err.response?.status === 401) {
          router.push("/login");
        } else {
          setError("เกิดข้อผิดพลาดในการโหลดข้อมูล");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [params.id, isAuthenticated, router]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-teal-500" />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <h2 className="text-xl font-bold text-slate-800">
          {error || "ไม่พบข้อมูลการจอง"}
        </h2>
        <button
          onClick={() => router.push("/")}
          className="mt-4 px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition"
        >
          กลับหน้าหลัก
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-12 px-4">
      <PaymentUpload booking={booking} />
    </div>
  );
}
