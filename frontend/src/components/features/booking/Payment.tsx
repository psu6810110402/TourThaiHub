"use client";

import { useBookingStore } from "@/stores/useBookingStore";
import { ChevronLeft, ChevronRight, CreditCard, Landmark, ScanQrCode, MoreHorizontal } from "lucide-react";

export const Step3Payment = () => {
    const { setStep, paymentMethod, setPaymentMethod } = useBookingStore();

    const paymentMethods = [
        { id: "PROMPTPAY", label: "พร้อมเพย์", sub: "สแกน QR Code ชำระเงิน", icon: <ScanQrCode className="text-[#1E293B]" /> },
        { id: "CREDIT", label: "บัตรเครดิต/เดบิต", sub: "Visa, Mastercard, JCB", icon: <CreditCard className="text-[#1E293B]" /> },
        { id: "BANK", label: "โอนผ่านธนาคาร", sub: "ธนาคารออนไลน์", icon: <Landmark className="text-[#1E293B]" /> },
        { id: "OTHER", label: "อื่นๆ", sub: "--", icon: <MoreHorizontal className="text-[#1E293B]" /> },
    ];

    return (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="space-y-8">
                <h2 className="text-xl font-black text-[#1E293B] flex items-center gap-3">
                    <div className="w-2 h-8 bg-emerald-500 rounded-full" />
                    เลือกช่องทางการชำระเงิน
                </h2>

                <div className="space-y-4">
                    {paymentMethods.map((method) => (
                        <button
                            key={method.id}
                            type="button"
                            onClick={() => setPaymentMethod(method.id)}
                            className={`
                                w-full p-8 rounded-[2.5rem] border-2 transition-all flex items-center gap-8 text-left group
                                ${paymentMethod === method.id
                                    ? 'border-[#10B981] bg-white ring-8 ring-[#10B981]/5 shadow-lg shadow-emerald-500/5'
                                    : 'border-transparent bg-[#F8FAFC] hover:bg-[#F1F5F9]'}
                            `}
                        >
                            <div className={`
                                w-14 h-14 rounded-[1.25rem] flex items-center justify-center shadow-inner border transition-all
                                ${paymentMethod === method.id ? 'bg-white border-[#10B981]/20 scale-110' : 'bg-[#F1F5F9] border-[#E2E8F0]'}
                            `}>
                                {method.icon}
                            </div>
                            <div className="flex-1">
                                <h4 className="font-black text-[#1E293B] text-lg">{method.label}</h4>
                                <p className="text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.2em] mt-1">{method.sub}</p>
                            </div>
                            <div className={`
                                w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all
                                ${paymentMethod === method.id ? 'border-[#10B981] bg-[#10B981]' : 'border-[#CBD5E1] background-white'}
                            `}>
                                {paymentMethod === method.id && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-between items-center pt-8 border-t border-[#F1F5F9]">
                <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="flex items-center gap-3 px-8 py-5 bg-[#64748B] text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-[#475569] transition-all"
                >
                    <ChevronLeft size={18} />
                    ย้อนกลับ
                </button>
                <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="flex items-center gap-3 px-12 py-5 bg-[#10B981] text-white rounded-2xl font-black text-lg uppercase tracking-widest hover:bg-[#059669] transition-all shadow-xl shadow-emerald-500/20 active:scale-[0.98]"
                >
                    ถัดไป
                    <ChevronRight size={20} />
                </button>
            </div>
        </div>
    );
};
