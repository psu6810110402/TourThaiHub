"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import { CheckCircle2, XCircle, Loader2, ChevronRight, Home } from "lucide-react";
import { motion } from "framer-motion";

export default function PaymentCompletePage() {
  const params = useParams();
  const router = useRouter();
  const bookingId = params.id as string;

  const [status, setStatus] = useState<"loading" | "success" | "failed" | "session-expired" | "pending">("loading");
  const [bookingData, setBookingData] = useState<any>(null);
  const [stillWaitingMessage, setStillWaitingMessage] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [chargeId, setChargeId] = useState<string | null>(null);

  useEffect(() => {
    const verifyPayment = async () => {
      try {
        // 1. Verify session state (security check/fallback)
        const pendingPayment = sessionStorage.getItem("pending_payment");
        if (pendingPayment) {
           const parsed = JSON.parse(pendingPayment);
           if (parsed.bookingId !== bookingId) {
             console.warn("Booking ID mismatch in session");
           }
           if (parsed.chargeId) {
             console.log("[Verify] Found chargeId in session:", parsed.chargeId);
             setChargeId(parsed.chargeId);
           }
        }

        // 2. Poll/Check booking status from backend
        // We give the webhook some time to process
        let attempts = 0;
        const maxAttempts = 5; // ลดจำนวนครั้งเป็น 5 ครั้ง เพื่อไม่ให้เซิร์ฟเวอร์โหลดหนัก
        let currentPaymentStatus = "";
        
        const checkStatus = async () => {
          try {
            console.log(`[Verify] Checking status for booking: ${bookingId} (Attempt ${attempts + 1}/${maxAttempts})`);
            
            // Add a small delay for the first few attempts to let webhooks finish
            if (attempts < 2) await new Promise(r => setTimeout(r, 1000));

            const res = await api.get(`/bookings/${bookingId}`);
            currentPaymentStatus = res.data.paymentStatus;
            console.log(`[Verify] API Response:`, {
              status: res.status,
              paymentStatus: res.data.paymentStatus,
              bookingStatus: res.data.status
            });

            if (res.data.paymentStatus === "PAID") {
              console.log(`[Verify] ✅ Payment SUCCESS for ${bookingId}`);
              setBookingData(res.data);
              setStatus("success");
              sessionStorage.removeItem("pending_payment");
              setStillWaitingMessage(null);
              return true;
            } else if (res.data.paymentStatus === "REJECTED" || res.data.status === "CANCELLED") {
              console.warn(`[Verify] ❌ Payment FAILED/CANCELLED for ${bookingId}`);
              setStatus("failed");
              sessionStorage.removeItem("pending_payment");
              setStillWaitingMessage(null);
              return true;
            }
          } catch (err: any) {
            console.error(`[Verify] 🔴 Polling error:`, err.response?.status, err.message);
            if (err.response?.status === 401) {
              console.error(`[Verify] CRITICAL: Session lost (401) during polling`);
              // Provide clear feedback instead of a false "failed" payment error
              setStatus("session-expired");
              setStillWaitingMessage(null);
              return true;
            }
          }
          return false;
        };

        const interval = setInterval(async () => {
           const done = await checkStatus();
           attempts++;
           
           if (attempts > 2 && attempts < maxAttempts) {
             setStillWaitingMessage("ยังคงตรวจสอบสถานะการชำระเงิน... อาจใช้เวลาสักครู่");
           } else {
             setStillWaitingMessage(null); // Clear message if status changes or attempts reset
           }

           if (done || attempts >= maxAttempts) {
             clearInterval(interval);
             if (!done) {
               console.error(`[Verify] ⌛ Polling timed out after ${maxAttempts} attempts`);
               if (currentPaymentStatus === "PENDING_VERIFICATION" || currentPaymentStatus === "PENDING") {
                 setStatus("pending");
               } else {
                 setStatus("failed");
               }
               setStillWaitingMessage(null);
             }
           }
        }, 5000); // เช็คทุกๆ 5 วินาทีแทน เพื่อเซฟเซิร์ฟเวอร์

      } catch (error) {
        console.error("Verification failed", error);
        setStatus("failed");
        setStillWaitingMessage(null);
      }
    };

    if (bookingId) verifyPayment();
  }, [bookingId]);

  const handleSyncStatus = async () => {
    if (!chargeId || isSyncing) return;
    
    setIsSyncing(true);
    setStillWaitingMessage("กำลังเชื่อมต่อกับ Omise เพื่อตรวจสอบสถานะล่าสุด...");
    
    try {
      console.log(`[Sync] Requesting manual sync for charge: ${chargeId}`);
      const res = await api.get(`/payments/sync-status/${chargeId}`);
      console.log(`[Sync] Sync Response:`, res.data);
      
      // After sync, wait a moment and then check booking status again
      await new Promise(r => setTimeout(r, 1500));
      const bookingRes = await api.get(`/bookings/${bookingId}`);
      
      if (bookingRes.data.paymentStatus === "PAID") {
        setBookingData(bookingRes.data);
        setStatus("success");
      } else {
        setStillWaitingMessage("ตรวจสอบแล้ว: ยังไม่พบรายการชำระเงินที่สำเร็จ");
        setTimeout(() => setStillWaitingMessage(null), 3000);
      }
    } catch (err: any) {
      console.error("[Sync] Sync failed:", err);
      setStillWaitingMessage("เกิดข้อผิดพลาดในการตรวจสอบ กรุณาลองใหม่");
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-8">
        {status === "loading" && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
            className="flex flex-col items-center gap-4"
          >
            <Loader2 className="w-16 h-16 text-emerald-500 animate-spin" />
            <h1 className="text-2xl font-black text-slate-800">กำลังตรวจสอบสถานะการชำระเงิน...</h1>
            <p className="text-slate-500 font-medium">กรุณารอสักครู่ ระบบกำลังยืนยันรายการของคุณ</p>
            {stillWaitingMessage && (
              <motion.p 
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-amber-600 text-sm font-bold bg-amber-50 px-4 py-2 rounded-full border border-amber-100"
              >
                {stillWaitingMessage}
              </motion.p>
            )}

            {chargeId && status === "loading" && (
              <button
                onClick={handleSyncStatus}
                disabled={isSyncing}
                className="mt-4 px-6 py-3 bg-white border-2 border-slate-200 text-slate-600 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-50 transition-all flex items-center gap-2 shadow-sm"
              >
                {isSyncing ? <Loader2 size={14} className="animate-spin" /> : <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />}
                กดเพื่อตรวจสอบสถานะทันที (Sync Status)
              </button>
            )}
          </motion.div>
        )}

        {status === "success" && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }} 
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            <div className="w-24 h-24 bg-emerald-500 text-white rounded-[2.5rem] flex items-center justify-center mx-auto shadow-2xl shadow-emerald-500/30">
              <CheckCircle2 size={48} />
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl font-black text-[#1E293B]">ชำระเงินสำเร็จ!</h1>
              <p className="text-emerald-600 font-bold">การจองทัวร์ของคุณได้รับการยืนยันแล้ว</p>
            </div>
            
            <div className="bg-slate-50 rounded-3xl p-6 border border-slate-200">
               <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">รหัสการจอง</p>
               <p className="text-2xl font-black text-slate-800 tracking-tight">{bookingData?.bookingCode}</p>
            </div>

            <div className="flex flex-col gap-3 pt-4">
              <button
                onClick={() => router.push("/bookings")}
                className="w-full py-5 bg-[#1E293B] text-white rounded-2xl font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20"
              >
                ดูรายการจองของฉัน
              </button>
            </div>
          </motion.div>
        )}

        {status === "failed" && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }} 
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            <div className="w-24 h-24 bg-rose-500 text-white rounded-[2.5rem] flex items-center justify-center mx-auto shadow-2xl shadow-rose-500/30">
              <XCircle size={48} />
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl font-black text-[#1E293B]">การชำระเงินไม่สำเร็จ</h1>
              <p className="text-rose-600 font-bold">ขออภัย รายการของคุณถูกยกเลิกหรือล้มเหลว</p>
            </div>
            
            <p className="text-slate-500 text-sm">
              กรุณาตรวจสอบข้อมูลบัตรและลองใหม่อีกครั้ง หรือติดต่อเจ้าหน้าที่หากคุณมั่นใจว่ายอดเงินถูกหักแล้ว
            </p>

            <div className="flex flex-col gap-3 pt-4">
              <button
                onClick={() => router.push("/")}
                className="w-full py-5 bg-white text-slate-600 border-2 border-slate-200 rounded-2xl font-black uppercase tracking-widest hover:bg-slate-50 transition-all"
              >
                กลับไปหน้าหลัก
              </button>
            </div>
          </motion.div>
        )}

        {status === "session-expired" && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }} 
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            <div className="w-24 h-24 bg-amber-500 text-white rounded-[2.5rem] flex items-center justify-center mx-auto shadow-2xl shadow-amber-500/30">
              <XCircle size={48} />
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl font-black text-[#1E293B]">เซสชันหมดอายุ</h1>
              <p className="text-amber-600 font-bold">ระบบได้รับข้อมูลจากธนาคารแล้ว แต่คุณต้องล็อกอินใหม่เพื่อดูสถานะ</p>
            </div>
            
            <p className="text-slate-500 text-sm">
              ไม่ต้องกังวล หากคุณถูกหักเงินไปแล้ว การจองจะสมบูรณ์อัตโนมัติ กรุณาล็อกอินเพื่อดูรายการจอง
            </p>

            <div className="flex flex-col gap-3 pt-4">
              <button
                onClick={() => {
                  window.location.href = `/login?redirect=/bookings/${bookingId}`;
                }}
                className="w-full py-5 bg-[#1E293B] text-white rounded-2xl font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20"
              >
                เข้าสู่ระบบใหม่
              </button>
            </div>
          </motion.div>
        )}

        {status === "pending" && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }} 
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            <div className="w-24 h-24 bg-amber-500 text-white rounded-[2.5rem] flex items-center justify-center mx-auto shadow-2xl shadow-amber-500/30">
              <Loader2 size={48} className="animate-spin" />
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl font-black text-[#1E293B]">ส่งให้แอดมินตรวจสอบ</h1>
              <p className="text-amber-600 font-bold">เนื่องจากการตรวจสอบอัตโนมัติล่าช้า ระบบได้ส่งเรื่องให้แอดมินตรวจสอบยอดเงินของคุณแทน</p>
            </div>
            
            <p className="text-slate-500 text-sm">
              เมื่อตรวจสอบสำเร็จ (ใช้เวลาไม่นาน) สถานะในรายการจองของคุณจะกลายเป็น "ชำระเงินแล้ว" โดยอัตโนมัติ
            </p>

            <div className="flex flex-col gap-3 pt-4">
              <button
                onClick={() => router.push("/bookings")}
                className="w-full py-5 bg-[#1E293B] text-white rounded-2xl font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20"
              >
                ดูรายการจองของฉัน
              </button>
              <button
                onClick={() => router.push("/")}
                className="w-full py-5 bg-white text-slate-600 border-2 border-slate-200 rounded-2xl font-black uppercase tracking-widest hover:bg-slate-50 transition-all"
              >
                กลับไปหน้าหลัก
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
