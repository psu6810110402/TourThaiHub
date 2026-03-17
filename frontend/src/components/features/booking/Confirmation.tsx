"use client";

import { useBookingStore } from "@/stores/useBookingStore";
import {
  CheckCircle2,
  Phone,
  Mail,
  User,
  Calendar,
  Clock,
  Edit3,
  ClipboardCheck,
  ChevronRight,
  Sparkles,
  CreditCard,
  ScanQrCode,
  MoreHorizontal,
  RefreshCw,
  X,
  Timer,
  Loader2,
  Send,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { th } from "date-fns/locale";
import api from "@/lib/api";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getImageUrl } from "@/lib/utils";
import toast from "react-hot-toast";
import { TestCardSelector } from "./test/TestCardSelector";

declare global {
  interface Window {
    Omise: any;
  }
}

const SummaryBlock = ({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit?: () => void;
  children: React.ReactNode;
}) => (
  <div className="bg-[#F8FAFC] rounded-2xl md:rounded-[2.5rem] border border-[#E2E8F0] overflow-hidden group hover:border-emerald-200 transition-colors shadow-sm">
    <div className="px-5 md:px-8 py-4 md:py-5 flex justify-between items-center bg-[#F1F5F9]/50 transition-colors group-hover:bg-emerald-50/50">
      <h3 className="text-sm font-black text-[#475569] uppercase tracking-widest">
        {title}
      </h3>
      {onEdit && (
        <button
          onClick={onEdit}
          className="flex items-center gap-1.5 text-xs font-black text-emerald-600 hover:text-emerald-700 transition-all uppercase tracking-tighter bg-white px-3 py-1.5 rounded-full shadow-sm border border-emerald-100"
        >
          <Edit3 size={12} />
          แก้ไข
        </button>
      )}
    </div>
    <div className="p-5 md:p-8">{children}</div>
  </div>
);

export const Step3Confirmation = ({ tour }: { tour: any }) => {
  const router = useRouter();
  const {
    setStep,
    selectedScheduleDetails,
    totalPeople,
    attendees,
    contactInfo,
    idempotencyKey,
    scheduleId,
    promoCode,
    reset,
    discount,
    paymentMethod,
    setPaymentMethod,
    updateBookingData,
  } = useBookingStore();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingSuccessData, setBookingSuccessData] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [chargeId, setChargeId] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const [currentBookingId, setCurrentBookingId] = useState<string | null>(null);
  const [currentBookingVersion, setCurrentBookingVersion] = useState<number>(0);

  // Hydrate QR state on mount
  useEffect(() => {
    const pending = sessionStorage.getItem('pending_payment');
    if (pending) {
      try {
        const parsed = JSON.parse(pending);
        // Ensure it's the same booking
        if (parsed.bookingId && (parsed.bookingId === currentBookingId)) {
          if (parsed.qrCodeUrl) setQrCodeUrl(parsed.qrCodeUrl);
          if (parsed.chargeId) setChargeId(parsed.chargeId);
        }
      } catch (e) {
        console.error("Failed to hydrate pending payment:", e);
      }
    }
  }, [currentBookingId]);

  // Credit Card States
  const [card, setCard] = useState({
    name: "",
    number: "",
    expiry: "",
    cvv: "",
  });

  // 15 Minutes Countdown Timer
  const [timeLeft, setTimeLeft] = useState(900); // 15 minutes = 900 seconds

  useEffect(() => {
    if (window.Omise) {
      window.Omise.setPublicKey(process.env.NEXT_PUBLIC_OMISE_PUBLIC_KEY);
    }
  }, []);

  useEffect(() => {
    if (bookingSuccessData) return; // Stop timer if booked
    if (timeLeft <= 0) {
      setErrorMessage("เซสชันการจองหมดเวลาแล้ว กรุณาทำรายการใหม่");
      return;
    }

    const timerId = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timerId);
  }, [timeLeft, bookingSuccessData]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  // Refresh idempotency key if we hit a conflict or just to be safe when entering confirm step
  useEffect(() => {
    if (!idempotencyKey) {
      updateBookingData({ idempotencyKey: crypto.randomUUID() });
    }
  }, [idempotencyKey, updateBookingData]);

  const handleConfirm = async () => {
    // 0. Branch: If PromptPay and QR is already shown, handle SLIP UPLOAD
    if (paymentMethod === "PROMPTPAY" && qrCodeUrl && slipFile) {
      if (!currentBookingId) return;
      setIsSubmitting(true);
      setErrorMessage("");
      try {
        const formData = new FormData();
        formData.append("slip", slipFile);
        formData.append("version", currentBookingVersion.toString());

        await api.post(`/bookings/${currentBookingId}/payment`, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });

        toast.success("ส่งหลักฐานสำเร็จ! เราเดี๋ยวดำเนินการตรวจสอบ");
        // Transition to completion page (or show success state)
        router.push(`/bookings/${currentBookingId}/payment/complete`);
        return;
      } catch (error: any) {
        console.error("Slip upload failed:", error);
        setErrorMessage(error.response?.data?.message || "อัปโหลดสลิปลงเหลว");
        return;
      } finally {
        setIsSubmitting(false);
      }
    }

    // 1. Validation for Credit Card
    if (paymentMethod === "CREDIT") {
      if (!window.Omise) {
        setErrorMessage("ระบบชำระเงินกำลังโหลด... กรุณารอสักครู่");
        return;
      }
      const pKey = process.env.NEXT_PUBLIC_OMISE_PUBLIC_KEY;
      if (!pKey) {
        console.error("CRITICAL: NEXT_PUBLIC_OMISE_PUBLIC_KEY is not defined in environment variables.");
        setErrorMessage("ระบบขัดข้อง: ไม่พบ App Configuration (PKey) กรุณาแจ้งผู้ดูแลระบบ");
        return;
      }
      window.Omise.setPublicKey(pKey);

      if (!card.number || !card.expiry || !card.cvv) {
        setErrorMessage("กรุณาระบุข้อมูลบัตรเครดิตให้ครบถ้วน");
        return;
      }
    }

    setIsSubmitting(true);
    setErrorMessage("");
    try {
      let sourceOrToken = "";
      let isToken = false;

      // 1. Tokenization / Source Creation
      if (paymentMethod === "CREDIT") {
        const [expiry_month, expiry_year] = card.expiry.split("/");
        
        sourceOrToken = await new Promise((resolve, reject) => {
          window.Omise.createToken(
            "card",
            {
              name: card.name || contactInfo.contactName,
              number: card.number.replace(/\s/g, ""),
              expiration_month: parseInt(expiry_month),
              expiration_year: parseInt("20" + expiry_year),
              security_code: card.cvv,
            },
            (statusCode: number, response: any) => {
              if (statusCode === 200) {
                resolve(response.id);
              } else {
                console.error("Omise Token Search Error:", response);
                const msg = response.message === "number is invalid" ? "หมายเลขบัตรไม่ถูกต้อง" : 
                            response.message === "expiration_month is invalid" ? "เดือนที่หมดอายุไม่ถูกต้อง" :
                            response.message === "expiration_year is invalid" ? "ปีที่หมดอายุไม่ถูกต้อง" :
                            response.message === "security_code is invalid" ? "รหัส CVC/CVV ไม่ถูกต้อง" :
                            response.message;
                reject(new Error(msg || "Tokenization failed"));
              }
            }
          );
        });
        isToken = true;
      } else if (paymentMethod === "PROMPTPAY") {
        const sourceRes = await api.post("/payments/promptpay/source", {
           amount: netPrice 
        });
        sourceOrToken = sourceRes.data.id;
        isToken = false;
      }

      // 2. Create Booking First
      const sanitizedAttendees = attendees.map((a) => ({
        firstName: a.firstName,
        lastName: a.lastName,
        gender: a.gender,
        dateOfBirth: a.dateOfBirth || "2000-01-01",
      }));

      const extraInfo = [
        contactInfo.specialRequest,
        ...attendees.filter(a => a.allergyId).map(a => `Allergy(${a.firstName}): ${a.allergyId}`)
      ].filter(Boolean).join(" | ");

      const bookingRes = await api.post("/bookings", {
        idempotencyKey,
        scheduleId,
        totalPeople,
        attendees: sanitizedAttendees,
        contactName: contactInfo.contactName || "Customer",
        contactEmail: contactInfo.contactEmail,
        contactPhone: contactInfo.contactPhone,
        specialRequest: extraInfo || undefined,
        promotionCode: promoCode || undefined,
      });

      const bookingId = bookingRes.data.id;
      const bookingVer = bookingRes.data.version ?? 0;
      setCurrentBookingId(bookingId);
      setCurrentBookingVersion(bookingVer);

      // 3. Create Charge
      const chargeRes = await api.post("/payments/charge", {
        amount: netPrice,
        sourceOrToken,
        isToken,
        bookingId,
      }, {
        headers: {
          'X-Idempotency-Key': idempotencyKey
        }
      });

      // 4. Handle Result
      if (chargeRes.data.authorize_uri && paymentMethod !== "PROMPTPAY") {
        sessionStorage.setItem('pending_payment', JSON.stringify({
           bookingId,
           chargeId: chargeRes.data.id,
           expiresAt: Date.now() + 15 * 60 * 1000,
           status: 'PENDING_REDIRECT'
        }));
        window.location.href = chargeRes.data.authorize_uri;
        return;
      }

      if (paymentMethod === "PROMPTPAY") {
        console.log("[Debug] Charge Response for PromptPay:", chargeRes.data);
        const qrUrl = chargeRes.data.download_uri || 
                     chargeRes.data.source?.scannable_code?.image?.download_uri;
        
        if (qrUrl) {
          setQrCodeUrl(qrUrl);
          setChargeId(chargeRes.data.id);
          
          // PERSIST: Store QR and Charge ID so they survive refresh
          sessionStorage.setItem('pending_payment', JSON.stringify({
            bookingId,
            chargeId: chargeRes.data.id,
            qrCodeUrl: qrUrl,
            expiresAt: Date.now() + 15 * 60 * 1000,
            status: 'PENDING_SLIP'
          }));

          toast.success("สร้าง QR Code สำเร็จ กรุณาสแกนเพื่อชำระเงิน หรือแนบสลิปด้านล่าง");
          return;
        } else {
          console.error("[Debug] CRITICAL: download_uri is MISSING", chargeRes.data);
          setErrorMessage("ไม่สามารถดึงข้อมูล QR Code ได้ในขณะนี้ (Missing download_uri)");
          return; // Stop here if QR fails, don't show success view!
        }
      }

      setBookingSuccessData(bookingRes.data);
      toast.success("การจองทัวร์สำเร็จ!");

    } catch (error: any) {
      console.error("Payment/Booking failed:", error);
      const msg = error.response?.data?.message || error.message || "การจองล้มเหลว";
      setErrorMessage(Array.isArray(msg) ? msg.join(", ") : msg);
      updateBookingData({ idempotencyKey: crypto.randomUUID() });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSyncStatus = async () => {
    const effectiveChargeId = chargeId || JSON.parse(sessionStorage.getItem('pending_payment') || '{}').chargeId;
    if (!effectiveChargeId || isSyncing) return;

    setIsSyncing(true);
    try {
      console.log(`[Sync] Requesting manual sync for charge: ${effectiveChargeId}`);
      const res = await api.get(`/payments/sync-status/${effectiveChargeId}`);
      console.log(`[Sync] Response:`, res.data);
      
      if (res.data.status === 'synced' || res.data.status === 'already_paid') {
        toast.success("ยืนยันการชำระเงินสำเร็จ!");
        // Refresh booking data or redirect
        const bookingRes = await api.get(`/bookings/${currentBookingId || res.data.bookingId}`);
        setBookingSuccessData(bookingRes.data);
        sessionStorage.removeItem('pending_payment');
      } else {
        toast.error(`สถานะปัจจุบัน: ${res.data.status || 'ยังไม่พบรายการชำระเงิน'}`);
      }
    } catch (err: any) {
      console.error("[Sync] Error:", err);
      toast.error("ไม่สามารถตรวจสอบสถานะได้ในขณะนี้");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSimulateSuccess = async () => {
    if (!currentBookingId) return;
    setIsSubmitting(true);
    try {
      await api.post(`/payments/simulate-success/${currentBookingId}`);
      toast.success("จำลองการชำระเงินสำเร็จ!");
      router.push(`/bookings/${currentBookingId}/payment/complete`);
    } catch (error) {
      console.error("Simulation failed", error);
      toast.error("การจำลองล้มเหลว");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRefreshKey = () => {
    updateBookingData({ idempotencyKey: crypto.randomUUID() });
    setErrorMessage("");
  };

  const [slipPreview, setSlipPreview] = useState<string | null>(null);
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSlipFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setSlipPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  if (bookingSuccessData) {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="space-y-10 text-center py-10"
        >
          <div className="bg-emerald-50 border-2 border-emerald-100 rounded-[3rem] p-12 shadow-2xl shadow-emerald-500/10 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Sparkles size={120} className="text-emerald-500" />
            </div>

            <div className="w-24 h-24 bg-emerald-500 text-white rounded-[2.5rem] flex items-center justify-center mx-auto shadow-2xl shadow-emerald-500/30 mb-8 relative z-10">
              <CheckCircle2 size={48} />
            </div>

            <div className="space-y-4 relative z-10">
              <h2 className="text-4xl font-black text-[#1E293B]">
                ขอต้อนรับเข้าสู่ทัวร์!
              </h2>
              <p className="text-lg font-bold text-emerald-600">
                การจองของคุณเสร็จสมบูรณ์แล้ว
              </p>
              <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-emerald-200 mt-8">
                <p className="text-[#64748B] font-black uppercase tracking-widest text-xs mb-2">
                  Booking Code
                </p>
                <p className="text-3xl font-black text-[#1E293B] tracking-tighter">
                  {bookingSuccessData.bookingCode}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-10">
            <button
              onClick={() => {
                reset();
                router.push("/bookings");
              }}
              className="flex-1 py-5 bg-[#1E293B] text-white rounded-2xl font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 active:scale-95"
            >
              ดูรายการจองของฉัน
            </button>
            <button
              onClick={() => {
                reset();
                router.push("/");
              }}
              className="flex-1 py-5 bg-white text-[#475569] border-2 border-[#E2E8F0] rounded-2xl font-black uppercase tracking-widest hover:bg-[#F8FAFC] transition-all active:scale-95"
            >
              กลับหน้าหลัก
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    );
  }

  if (!selectedScheduleDetails) return null;

  // S5: Count payable people (Exclude infants if their first name contains '[เด็กทารก]')
  const payablePeople = attendees.filter(a => !a.firstName.includes('[เด็กทารก]')).length;
  const totalPayablePeople = payablePeople > 0 ? payablePeople : totalPeople;

  const subtotal = selectedScheduleDetails.price * totalPayablePeople;
  const netPrice = subtotal - discount;

  const paymentMethods = [
    {
      id: "PROMPTPAY",
      label: "พร้อมเพย์",
      icon: <ScanQrCode className="w-5 h-5 text-[#1E293B]" />,
    },
    {
      id: "CREDIT",
      label: "บัตรเครดิต",
      icon: <CreditCard className="w-5 h-5 text-[#1E293B]" />,
    },
  ];

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="bg-[#AAF0D1] p-5 rounded-2xl flex items-center justify-center gap-3 border border-[#8FE0BD] flex-1 w-full">
          <ClipboardCheck size={18} className="text-[#065F46]" />
          <span className="text-[#065F46] font-black text-sm uppercase tracking-widest">
            ยืนยันความถูกต้องครั้งสุดท้าย
          </span>
        </div>
        <div className="bg-amber-100 p-5 rounded-2xl flex items-center justify-center gap-3 border border-amber-200 sm:w-auto w-full">
          <Timer size={18} className="text-amber-600" />
          <span className="text-amber-700 font-black text-sm uppercase tracking-widest">
            กรุณาชำระเงินภายใน {formatTime(timeLeft)}
          </span>
        </div>
      </div>

      {errorMessage && (
        <div className="bg-rose-50 border-2 border-rose-100 p-6 rounded-2xl flex flex-col gap-4 items-center animate-shake">
          <p className="text-rose-600 font-bold text-center text-sm">
            {errorMessage}
          </p>
          {errorMessage.includes("409") || errorMessage.includes("ซ้ำ") ? (
            <button
              onClick={handleRefreshKey}
              className="flex items-center gap-2 px-6 py-2 bg-rose-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-rose-700 transition-all shadow-md"
            >
              <RefreshCw size={14} /> ลองใหม่ (สร้างรหัสใหม่)
            </button>
          ) : null}
        </div>
      )}

      <div className="grid md:grid-cols-1 gap-6">
        <SummaryBlock
          title="ข้อมูลการติดต่อและผู้เดินทาง"
          onEdit={() => setStep(1)}
        >
          <div className="grid sm:grid-cols-2 gap-8 text-sm font-medium">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Phone size={14} className="text-[#94A3B8]" />
                <span className="text-[#475569]">
                  เบอร์โทร:{" "}
                  <span className="text-[#1E293B] font-black ml-1">
                    {contactInfo.contactPhone}
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-4">
                <Mail size={14} className="text-[#94A3B8]" />
                <span className="text-[#475569]">
                  อีเมล:{" "}
                  <span className="text-[#1E293B] font-black ml-1">
                    {contactInfo.contactEmail}
                  </span>
                </span>
              </div>
            </div>
            <div className="space-y-4">
              {attendees.map((a, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 text-[#1E293B] font-bold"
                >
                  <span className="text-lg">🧔</span>
                  <span>
                    {a.firstName} {a.lastName} ·{" "}
                    <span className="text-[#94A3B8] font-medium">
                      {a.gender === "MALE" ? "ชาย" : "หญิง"}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </SummaryBlock>

        <SummaryBlock title="ทัวร์ที่เลือก" onEdit={() => setStep(2)}>
          <div className="flex flex-col sm:flex-row gap-4 md:gap-6">
            <div className="w-full sm:w-24 h-48 sm:h-24 bg-slate-200 rounded-2xl flex items-center justify-center text-[#94A3B8] font-black text-xs shrink-0 border-2 border-white shadow-sm overflow-hidden">
              <img
                src={getImageUrl(tour.images || tour.image)}
                alt={tour.name}
                className="w-full h-full object-cover"
                onError={(e: any) =>
                  (e.target.src =
                    "https://placehold.co/800x600/e9c46a/ffffff?text=Tour")
                }
              />
            </div>
            <div className="space-y-3">
              <h4 className="text-lg font-black text-[#1E293B] leading-tight">
                {tour.name}
              </h4>
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2 text-xs font-bold text-[#64748B]">
                  <Clock size={12} className="text-[#F59E0B]" />
                  {tour.type === "PACKAGE" ? "Package Tour" : "One Day Trip"}
                </div>
                <div className="flex items-center gap-2 text-xs font-black text-rose-500">
                  <Calendar size={12} />
                  {format(
                    new Date(selectedScheduleDetails.startDate),
                    "d MMMM yyyy",
                    { locale: th },
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs font-black text-emerald-600">
                  <User size={12} />
                  รวม {totalPeople} คน
                </div>
              </div>
            </div>
          </div>
        </SummaryBlock>

        <SummaryBlock title="เลือกช่องทางการชำระเงิน">
          <div className="flex flex-col gap-4 md:gap-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {paymentMethods.map((method) => (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setPaymentMethod(method.id)}
                  className={`
                                        p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 text-center
                                        ${
                                          paymentMethod === method.id
                                            ? "border-[#10B981] bg-emerald-50 ring-4 ring-emerald-500/10 shadow-md"
                                            : "border-[#E2E8F0] bg-white hover:border-slate-300 hover:bg-slate-50"
                                        }
                                    `}
                >
                  <div
                    className={`p-3 rounded-xl ${paymentMethod === method.id ? "bg-white shadow-sm" : "bg-slate-100"}`}
                  >
                    {method.icon}
                  </div>
                  <span className="font-black text-[#1E293B] text-sm uppercase tracking-widest leading-tight">
                    {method.label}
                  </span>
                </button>
              ))}
            </div>

            {paymentMethod === "PROMPTPAY" && (
              <div className="bg-white rounded-2xl md:rounded-[2.5rem] border-2 border-slate-100 overflow-hidden shadow-sm">
                <div className="bg-[#1E293B] p-4 md:p-6 text-center text-white relative">
                   <div className="absolute top-0 right-0 p-4 opacity-10">
                      <ScanQrCode size={80} />
                   </div>
                   <img 
                    src="https://upload.wikimedia.org/wikipedia/commons/c/c5/PromptPay_logo.png" 
                    alt="PromptPay" 
                    className="h-8 mx-auto mb-3 brightness-0 invert"
                   />
                   <p className="text-xs font-black uppercase tracking-[0.2em] opacity-80">
                      Scan with your Bank App
                   </p>
                </div>

                <div className="p-5 md:p-10 flex flex-col items-center gap-6 md:gap-8">
                  <div className="relative group">
                    <div className="absolute -inset-4 bg-emerald-500/5 rounded-2xl md:rounded-[2.5rem] blur-2xl group-hover:bg-emerald-500/10 transition-all duration-700" />
                    <div className="w-56 h-56 md:w-64 md:h-64 bg-white rounded-2xl md:rounded-3xl overflow-hidden border-4 border-white shadow-2xl flex items-center justify-center relative z-10">
                      <img
                        src={qrCodeUrl || "https://placehold.co/400x400/f8fafc/334155?text=PROMPTPAY+QR"}
                        alt="Scan to pay via PromptPay"
                        className="w-full h-full object-contain"
                      />
                      {!qrCodeUrl && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50/95 backdrop-blur-sm gap-3 p-6 text-center">
                            <Loader2 size={32} className="text-slate-300 animate-spin" />
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-relaxed">
                              เตรียมข้อมูล QR Code...<br/>กรุณากดปุ่มด้านล่างเพื่อแสดง
                            </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-center space-y-3 w-full">
                    <div className="flex flex-col items-center gap-1">
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest">ยอดเงินที่ต้องชำระ</p>
                      <p className="text-4xl font-black text-[#1E293B] tracking-tighter">
                        ฿{netPrice.toLocaleString()}
                      </p>
                    </div>
                    
                    <div className="pt-4 space-y-3">
                      {!qrCodeUrl ? (
                        <button
                          onClick={handleConfirm}
                          disabled={isSubmitting}
                          className="w-full py-5 bg-[#1E293B] text-white rounded-2xl font-black text-sm uppercase tracking-[0.1em] hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 disabled:opacity-50 flex items-center justify-center gap-3 active:scale-95"
                        >
                          {isSubmitting ? <Loader2 size={20} className="animate-spin" /> : <ScanQrCode size={20} />}
                          แสดงคิวอาร์ (Get QR Code)
                        </button>
                      ) : (
                        <button
                          onClick={handleSyncStatus}
                          disabled={isSyncing}
                          className="w-full py-5 bg-emerald-600 text-white rounded-2xl font-black text-sm uppercase tracking-[0.1em] hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-3 active:scale-95"
                        >
                          {isSyncing ? <Loader2 size={20} className="animate-spin" /> : <CheckCircle2 size={20} />}
                          ฉันชำระเงินเรียบร้อยแล้ว
                        </button>
                      )}
                    </div>

                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pt-4">
                      Ref: {currentBookingId?.slice(0, 8).toUpperCase() || 'REF-TTH'}
                    </p>
                  </div>
                </div>

                {process.env.NODE_ENV === "development" && (
                  <div className="px-10 pb-8">
                    <button
                      onClick={handleSimulateSuccess}
                      className="w-full py-3 bg-slate-50 text-slate-400 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-slate-100 transition-colors border border-slate-100"
                    >
                      [DEV] Simulate Payment Success
                    </button>
                  </div>
                )}
              </div>
            )}

            {paymentMethod === "CREDIT" && (
              <div className="bg-white p-5 md:p-8 rounded-2xl md:rounded-3xl border-2 border-[#F1F5F9] space-y-4">
                <p className="text-xs font-black text-[#64748B] uppercase tracking-widest mb-2">
                  ข้อมูลบัตรเครดิต
                </p>
                <div className="space-y-3">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="เลขบัตร 16 หลัก"
                      value={card.number}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, "").replace(/(.{4})/g, "$1 ").trim().slice(0, 19);
                        setCard({ ...card, number: val });
                      }}
                      className="w-full h-12 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 text-sm font-bold focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                    />
                    <CreditCard
                      size={16}
                      className="absolute right-4 top-4 text-[#94A3B8]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="MM/YY"
                      value={card.expiry}
                      onChange={(e) => {
                        let val = e.target.value.replace(/\D/g, "");
                        if (val.length >= 2) val = val.slice(0, 2) + "/" + val.slice(2, 4);
                        setCard({ ...card, expiry: val.slice(0, 5) });
                      }}
                      className="w-full h-12 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                    <input
                      type="password"
                      placeholder="CVV"
                      value={card.cvv}
                      onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, "").slice(0, 3) })}
                      className="w-full h-12 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                </div>
                <TestCardSelector onSelect={(c) => setCard({ ...card, ...c })} />
              </div>
            )}

            {paymentMethod === "PROMPTPAY" && (
              <div className="space-y-4">
                <label className="block text-xs font-black text-rose-500 uppercase tracking-widest ml-2">
                  แนบหลักฐานการโอนเงิน
                </label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className={`cursor-pointer relative h-48 rounded-3xl border-2 border-dashed transition-all flex flex-col items-center justify-center gap-3 overflow-hidden ${slipPreview ? "border-emerald-500 bg-emerald-50" : "border-slate-300 bg-slate-50 hover:bg-[#F1F5F9]"}`}
                >
                  {slipPreview ? (
                    <>
                      <img
                        src={slipPreview}
                        className="w-full h-full object-contain p-2"
                        alt="Slip Preview"
                      />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSlipPreview(null);
                          setSlipFile(null);
                        }}
                        className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur shadow-md rounded-full flex items-center justify-center text-rose-500 hover:scale-110 transition-transform"
                      >
                        <X size={16} strokeWidth={3} />
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="w-12 h-12 bg-white rounded-2xl shadow-sm border border-slate-200 flex items-center justify-center text-slate-400">
                        <MoreHorizontal size={24} />
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-black text-slate-500 uppercase tracking-widest">
                          คลิกเพื่ออัปโหลดรูปสลิป
                        </p>
                        <p className="text-[10px] font-bold text-[#94A3B8] mt-1">
                          ไฟล์ JPG, PNG ไม่เกิน 5MB
                        </p>
                      </div>
                    </>
                  )}
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
              </div>
            )}
          </div>
        </SummaryBlock>

        <div className="bg-[#1E293B] rounded-[2.5rem] p-10 text-white space-y-6 shadow-2xl shadow-slate-900/40 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 blur-[120px] rounded-full" />
          <div className="relative space-y-4">
            <div className="flex justify-between items-center text-slate-400 font-bold text-sm">
              <span>ราคารวมค่าทัวร์</span>
              <span className="tabular-nums">฿{subtotal.toLocaleString()}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between items-center text-emerald-400 font-bold text-sm">
                <span>ส่วนลด</span>
                <span className="tabular-nums">
                  - ฿{discount.toLocaleString()}
                </span>
              </div>
            )}
            <div className="pt-6 border-t border-white/10 flex justify-between items-end">
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-300">
                  ยอดสุทธิที่ต้องชำระ
                </p>
              </div>
              <div className="text-right">
                <p className="text-4xl font-black text-emerald-400 tracking-tighter tabular-nums">
                  ฿{netPrice.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-10 flex flex-col sm:flex-row justify-between items-center gap-6 border-t border-[#F1F5F9]">
        <div className="text-center sm:text-left">
          <p className="text-2xl font-black text-[#1E293B] tabular-nums">
            ฿{netPrice.toLocaleString()} บาท
          </p>
        </div>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={
            !!(isSubmitting ||
            (paymentMethod === "PROMPTPAY" && qrCodeUrl && !slipFile))
          }
          className="group relative px-16 py-6 bg-[#10B981] text-white rounded-[2rem] font-black text-xl uppercase tracking-widest shadow-2xl shadow-emerald-500/30 hover:bg-[#059669] transition-all active:scale-[0.98] disabled:opacity-50 overflow-hidden"
        >
          <span className="relative z-10 flex items-center gap-3">
            {isSubmitting
              ? "กำลังจอง..."
              : paymentMethod === "CREDIT"
                ? "ชำระเงินและจองทัวร์"
                : qrCodeUrl ? "แจ้งชำระเงินแล้ว" : "ยืนยันการจองและแสดง QR"}
            {!isSubmitting && (
              <ChevronRight
                size={22}
                className="group-hover:translate-x-1 transition-transform"
              />
            )}
          </span>
          <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
        </button>
      </div>
    </div>
  );
};
