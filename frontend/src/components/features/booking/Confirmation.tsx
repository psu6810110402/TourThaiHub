"use client";

import { useBookingStore } from "@/stores/useBookingStore";
import {
  CheckCircle2,
  Phone,
  Mail,
  User,
  Landmark,
  MapPin,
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
} from "lucide-react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { th } from "date-fns/locale";
import api from "@/lib/api";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getImageUrl } from "@/lib/utils";

const SummaryBlock = ({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit?: () => void;
  children: React.ReactNode;
}) => (
  <div className="bg-[#F8FAFC] rounded-[2.5rem] border border-[#E2E8F0] overflow-hidden group hover:border-emerald-200 transition-colors shadow-sm">
    <div className="px-8 py-5 flex justify-between items-center bg-[#F1F5F9]/50 transition-colors group-hover:bg-emerald-50/50">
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
    <div className="p-8">{children}</div>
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

  // 15 Minutes Countdown Timer
  const [timeLeft, setTimeLeft] = useState(900); // 15 minutes = 900 seconds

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
    setIsSubmitting(true);
    setErrorMessage("");
    try {
      // Minimalist sanitized attendees - removing allergyId to avoid UUID validation error since it's just text
      const sanitizedAttendees = attendees.map((a) => ({
        firstName: a.firstName,
        lastName: a.lastName,
        gender: a.gender,
        dateOfBirth: a.dateOfBirth || "2000-01-01",
      }));

      // Collect all extra info into specialRequest
      const extraInfo = [
        contactInfo.specialRequest,
        ...attendees
          .filter((a) => a.allergyId)
          .map((a) => `Allergy(${a.firstName}): ${a.allergyId}`),
      ]
        .filter(Boolean)
        .join(" | ");

      const payload: any = {
        idempotencyKey,
        scheduleId,
        totalPeople,
        attendees: sanitizedAttendees,
        contactName: contactInfo.contactName || "Customer",
        contactEmail: contactInfo.contactEmail,
        contactPhone: contactInfo.contactPhone,
        specialRequest: extraInfo || undefined,
        promotionCode: promoCode || undefined,
      };

      const res = await api.post("/bookings", payload);

      // Upload the slip if present
      if (slipFile && paymentMethod === "PROMPTPAY") {
        console.log(
          "Uploading slip file:",
          slipFile.name,
          slipFile.size,
          slipFile.type,
        );
        const formData = new FormData();
        formData.append("slip", slipFile);
        formData.append("version", String(res.data.version || 0));

        await api.post(`/bookings/${res.data.id}/payment`, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
        console.log("Slip upload successful");
      }

      setBookingSuccessData(res.data);
    } catch (error: any) {
      console.error("Booking failed:", error);
      console.error("Exact backend error:", error.response?.data);

      // If the booking fails (e.g., 409 Conflict), the current idempotency key is burned.
      // Generate a new one so the user can try again immediately.
      updateBookingData({ idempotencyKey: crypto.randomUUID() });

      const msg = error.response?.data?.message;
      const fullMsg = Array.isArray(msg)
        ? msg.join(", ")
        : msg || "การจองล้มเหลว";
      setErrorMessage(fullMsg);

      // If it's a conflict (409), suggest refreshing the key
      if (error.response?.status === 409) {
        setErrorMessage(
          (prev) =>
            prev + " (รหัสการทำรายการซ้ำ กรุณากดปุ่มลองใหม่เพื่อสร้างรหัสใหม่)",
        );
      }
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

  const subtotal = selectedScheduleDetails.price * totalPeople;
  const netPrice = subtotal - discount;

  const getPaymentLabel = (id: string) => {
    switch (id) {
      case "PROMPTPAY":
        return "พร้อมเพย์";
      case "CREDIT":
        return "บัตรเครดิต/เดบิต";
      case "BANK":
        return "โอนผ่านธนาคาร";
      default:
        return "อื่นๆ";
    }
  };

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
          <div className="flex gap-6">
            <div className="w-24 h-24 bg-slate-200 rounded-2xl flex items-center justify-center text-[#94A3B8] font-black text-xs shrink-0 border-2 border-white shadow-sm overflow-hidden">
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
          <div className="flex flex-col gap-6">
            {/* Inline Payment Selection */}
            <div className="grid grid-cols-2 gap-4">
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

            {/* Detailed Payment Info */}
            {paymentMethod === "PROMPTPAY" && (
              <div className="bg-white p-8 rounded-3xl border border-dashed border-slate-300 flex flex-col items-center gap-4">
                <p className="text-xs font-black text-[#64748B] uppercase tracking-widest">
                  สแกนเพื่อชำระเงิน
                </p>
                <div className="w-64 h-64 bg-slate-100 rounded-2xl overflow-hidden border-4 border-white shadow-xl flex items-center justify-center">
                  <img
                    src="https://placehold.co/400x400/eeeeee/333333?text=QR+Code"
                    alt="Scan to pay via PromptPay"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="text-center space-y-1">
                  <p className="text-sm font-black text-[#1E293B]">
                    บริษัท ทัวร์ไทย ฮับ จำกัด
                  </p>
                  <p className="text-xs font-bold text-emerald-600">
                    ยอดชำระ: ฿{netPrice.toLocaleString()}
                  </p>
                </div>
              </div>
            )}

            {paymentMethod === "CREDIT" && (
              <div className="bg-white p-8 rounded-3xl border-2 border-[#F1F5F9] space-y-4">
                <p className="text-xs font-black text-[#64748B] uppercase tracking-widest mb-2">
                  ข้อมูลบัตรเครดิต
                </p>
                <div className="space-y-3">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="เลขบัตร 16 หลัก"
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
                      className="w-full h-12 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                    <input
                      type="text"
                      placeholder="CVV"
                      className="w-full h-12 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 text-sm font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Slip Upload Field */}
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
            isSubmitting || (paymentMethod === "PROMPTPAY" && !slipPreview)
          }
          className="group relative px-16 py-6 bg-[#10B981] text-white rounded-[2rem] font-black text-xl uppercase tracking-widest shadow-2xl shadow-emerald-500/30 hover:bg-[#059669] transition-all active:scale-[0.98] disabled:opacity-50 overflow-hidden"
        >
          <span className="relative z-10 flex items-center gap-3">
            {isSubmitting
              ? "กำลังจอง..."
              : paymentMethod === "CREDIT"
                ? "ชำระเงินและจองทัวร์"
                : "ยืนยันการเเจ้งชำระเงิน"}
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
