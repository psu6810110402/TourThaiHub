"use client";

import { useBookingStore } from "@/stores/useBookingStore";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Phone, Mail, User, Landmark, MapPin, Calendar, Clock, Edit3, ClipboardCheck, ChevronRight, Sparkles, CreditCard, ScanQrCode, MoreHorizontal, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { th } from "date-fns/locale";
import api from "@/lib/api";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getImageUrl } from "@/lib/utils";

export const Step4Confirmation = ({ tour }: { tour: any }) => {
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
        updateBookingData
    } = useBookingStore();

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [bookingSuccessData, setBookingSuccessData] = useState<any>(null);
    const [errorMessage, setErrorMessage] = useState("");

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
            const sanitizedAttendees = attendees.map(a => ({
                firstName: a.firstName,
                lastName: a.lastName,
                gender: a.gender,
                dateOfBirth: a.dateOfBirth || "2000-01-01"
            }));

            // Collect all extra info into specialRequest
            const extraInfo = [
                contactInfo.specialRequest,
                ...attendees.filter(a => a.allergyId).map(a => `Allergy(${a.firstName}): ${a.allergyId}`)
            ].filter(Boolean).join(" | ");

            const payload: any = {
                idempotencyKey,
                scheduleId,
                totalPeople,
                attendees: sanitizedAttendees,
                contactName: contactInfo.contactName || "Customer",
                contactEmail: contactInfo.contactEmail,
                contactPhone: contactInfo.contactPhone,
                specialRequest: extraInfo || undefined,
                promotionCode: promoCode || undefined
            };

            const res = await api.post('/bookings', payload);
            setBookingSuccessData(res.data);
        } catch (error: any) {
            console.error("Booking failed:", error);
            const msg = error.response?.data?.message;
            const fullMsg = Array.isArray(msg) ? msg.join(", ") : (msg || "การจองล้มเหลว");
            setErrorMessage(fullMsg);

            // If it's a conflict (409), suggest refreshing the key
            if (error.response?.status === 409) {
                setErrorMessage(prev => prev + " (รหัสการทำรายการซ้ำ กรุณากดปุ่มลองใหม่เพื่อสร้างรหัสใหม่)");
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRefreshKey = () => {
        updateBookingData({ idempotencyKey: crypto.randomUUID() });
        setErrorMessage("");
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
                            <h2 className="text-4xl font-black text-[#1E293B]">ขอต้อนรับเข้าสู่ทัวร์!</h2>
                            <p className="text-lg font-bold text-emerald-600">การจองของคุณเสร็จสมบูรณ์แล้ว</p>
                            <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-emerald-200 mt-8">
                                <p className="text-[#64748B] font-black uppercase tracking-widest text-xs mb-2">Booking Code</p>
                                <p className="text-3xl font-black text-[#1E293B] tracking-tighter">{bookingSuccessData.bookingCode}</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 pt-10">
                        <button
                            onClick={() => { reset(); router.push('/bookings'); }}
                            className="flex-1 py-5 bg-[#1E293B] text-white rounded-2xl font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 active:scale-95"
                        >
                            ดูรายการจองของฉัน
                        </button>
                        <button
                            onClick={() => { reset(); router.push('/'); }}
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

    const SummaryBlock = ({ title, onEdit, children }: { title: string, onEdit: () => void, children: React.ReactNode }) => (
        <div className="bg-[#F8FAFC] rounded-[2.5rem] border border-[#E2E8F0] overflow-hidden group hover:border-emerald-200 transition-colors shadow-sm">
            <div className="px-8 py-5 flex justify-between items-center bg-[#F1F5F9]/50 transition-colors group-hover:bg-emerald-50/50">
                <h3 className="text-sm font-black text-[#475569] uppercase tracking-widest">{title}</h3>
                <button
                    onClick={onEdit}
                    className="flex items-center gap-1.5 text-xs font-black text-emerald-600 hover:text-emerald-700 transition-all uppercase tracking-tighter bg-white px-3 py-1.5 rounded-full shadow-sm border border-emerald-100"
                >
                    <Edit3 size={12} />
                    แก้ไข
                </button>
            </div>
            <div className="p-8">
                {children}
            </div>
        </div>
    );

    const getPaymentLabel = (id: string) => {
        switch (id) {
            case "PROMPTPAY": return "พร้อมเพย์";
            case "CREDIT": return "บัตรเครดิต/เดบิต";
            case "BANK": return "โอนผ่านธนาคาร";
            default: return "อื่นๆ";
        }
    };

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-[#AAF0D1] p-5 rounded-2xl flex items-center justify-center gap-3 border border-[#8FE0BD]">
                <ClipboardCheck size={18} className="text-[#065F46]" />
                <span className="text-[#065F46] font-black text-sm uppercase tracking-widest">ยืนยันความถูกต้องครั้งสุดท้าย</span>
            </div>

            {errorMessage && (
                <div className="bg-rose-50 border-2 border-rose-100 p-6 rounded-2xl flex flex-col gap-4 items-center animate-shake">
                    <p className="text-rose-600 font-bold text-center text-sm">{errorMessage}</p>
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
                <SummaryBlock title="ข้อมูลการติดต่อและผู้เดินทาง" onEdit={() => setStep(1)}>
                    <div className="grid sm:grid-cols-2 gap-8 text-sm font-medium">
                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <Phone size={14} className="text-[#94A3B8]" />
                                <span className="text-[#475569]">เบอร์โทร: <span className="text-[#1E293B] font-black ml-1">{contactInfo.contactPhone}</span></span>
                            </div>
                            <div className="flex items-center gap-4">
                                <Mail size={14} className="text-[#94A3B8]" />
                                <span className="text-[#475569]">อีเมล: <span className="text-[#1E293B] font-black ml-1">{contactInfo.contactEmail}</span></span>
                            </div>
                        </div>
                        <div className="space-y-4">
                            {attendees.map((a, i) => (
                                <div key={i} className="flex items-center gap-4 text-[#1E293B] font-bold">
                                    <span className="text-lg">🧔</span>
                                    <span>{a.firstName} {a.lastName} · <span className="text-[#94A3B8] font-medium">{a.gender === 'MALE' ? 'ชาย' : 'หญิง'}</span></span>
                                </div>
                            ))}
                        </div>
                    </div>
                </SummaryBlock>

                <SummaryBlock title="ทัวร์ที่เลือก" onEdit={() => setStep(2)}>
                    <div className="flex gap-6">
                        <div className="w-24 h-24 bg-slate-200 rounded-2xl flex items-center justify-center text-[#94A3B8] font-black text-xs shrink-0 border-2 border-white shadow-sm overflow-hidden">
                            <img
                                src={getImageUrl(tour.images?.[0])}
                                alt={tour.name}
                                className="w-full h-full object-cover"
                                onError={(e: any) => e.target.src = "https://placehold.co/800x600/e9c46a/ffffff?text=Tour"}
                            />
                        </div>
                        <div className="space-y-3">
                            <h4 className="text-lg font-black text-[#1E293B] leading-tight">{tour.name}</h4>
                            <div className="flex flex-wrap gap-4">
                                <div className="flex items-center gap-2 text-xs font-bold text-[#64748B]">
                                    <Clock size={12} className="text-[#F59E0B]" />
                                    One Day Trip
                                </div>
                                <div className="flex items-center gap-2 text-xs font-black text-rose-500">
                                    <Calendar size={12} />
                                    {format(new Date(selectedScheduleDetails.startDate), 'd MMMM yyyy', { locale: th })}
                                </div>
                                <div className="flex items-center gap-2 text-xs font-black text-emerald-600">
                                    <User size={12} />
                                    รวม {totalPeople} คน
                                </div>
                            </div>
                        </div>
                    </div>
                </SummaryBlock>

                <SummaryBlock title="ช่องทางการชำระเงิน" onEdit={() => setStep(3)}>
                    <div className="flex items-center gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-sm">
                        {paymentMethod === 'PROMPTPAY' ? <ScanQrCode size={20} className="text-[#1E293B]" /> :
                            paymentMethod === 'CREDIT' ? <CreditCard size={20} className="text-[#1E293B]" /> :
                                <Landmark size={20} className="text-[#1E293B]" />}
                        <span className="font-black text-[#1E293B] uppercase tracking-[0.1em]">
                            {getPaymentLabel(paymentMethod)}
                        </span>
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
                                <span className="tabular-nums">- ฿{discount.toLocaleString()}</span>
                            </div>
                        )}
                        <div className="pt-6 border-t border-white/10 flex justify-between items-end">
                            <div className="space-y-1">
                                <p className="text-sm font-bold text-slate-300">ยอดสุทธิที่ต้องชำระ</p>
                            </div>
                            <div className="text-right">
                                <p className="text-4xl font-black text-emerald-400 tracking-tighter tabular-nums">฿{netPrice.toLocaleString()}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="pt-10 flex flex-col sm:flex-row justify-between items-center gap-6 border-t border-[#F1F5F9]">
                <div className="text-center sm:text-left">
                    <p className="text-2xl font-black text-[#1E293B] tabular-nums">฿{netPrice.toLocaleString()} บาท</p>
                </div>
                <button
                    type="button"
                    onClick={handleConfirm}
                    disabled={isSubmitting}
                    className="group relative px-16 py-6 bg-[#10B981] text-white rounded-[2rem] font-black text-xl uppercase tracking-widest shadow-2xl shadow-emerald-500/30 hover:bg-[#059669] transition-all active:scale-[0.98] disabled:opacity-50 overflow-hidden"
                >
                    <span className="relative z-10 flex items-center gap-3">
                        {isSubmitting ? 'กำลังจอง...' : 'ยืนยันการจองตอนนี้'}
                        {!isSubmitting && <ChevronRight size={22} className="group-hover:translate-x-1 transition-transform" />}
                    </span>
                    <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                </button>
            </div>
        </div>
    );
};
