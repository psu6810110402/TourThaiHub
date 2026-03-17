"use client";

import { useState } from "react";
import { X, AlertCircle, Loader2, Send } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import api from "@/lib/api";
import { toast } from "react-hot-toast";

interface RefundModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingId: string;
  bookingCode: string;
  onSuccess?: () => void;
}

export default function RefundModal({
  isOpen,
  onClose,
  bookingId,
  bookingCode,
  onSuccess,
}: RefundModalProps) {
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      toast.error("กรุณาระบุเหตุผลในการขอคืนเงิน");
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post(`/bookings/${bookingId}/refund`, { reason });
      toast.success("ส่งคำขอคืนเงินเรียบร้อยแล้ว เจ้าหน้าที่จะดำเนินการตรวจสอบโดยเร็วที่สุด");
      onSuccess?.();
      onClose();
    } catch (error: any) {
      console.error("Refund request failed:", error);
      const msg = error.response?.data?.message || "ไม่สามารถส่งคำขอคืนเงินได้ในขณะนี้";
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="bg-rose-50 px-8 py-6 flex items-center justify-between border-b border-rose-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-rose-500 text-white rounded-xl flex items-center justify-center shadow-lg shadow-rose-500/20">
                  <AlertCircle size={20} />
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-800 tracking-tight">ขอคืนเงิน</h3>
                  <p className="text-rose-600 text-xs font-bold uppercase tracking-wider">{bookingCode}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-rose-100 text-rose-400 hover:text-rose-600 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="space-y-4">
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest ml-1">
                  เหตุผลในการขอคืนเงิน
                </label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="กรุณาระบุเหตุผล เช่น ติดธุระด่วน, ต้องการเปลี่ยนรอบ, ฯลฯ"
                  className="w-full h-40 bg-slate-50 border-2 border-slate-100 rounded-3xl p-5 text-sm font-medium focus:ring-4 focus:ring-rose-500/10 focus:border-rose-200 outline-none transition-all resize-none"
                  disabled={isSubmitting}
                />
                <p className="text-[10px] text-slate-400 font-bold px-2">
                  * การขอคืนเงินเป็นไปตามนโยบายของทางบริษัท เจ้าหน้าที่จะใช้เวลาจัดทำรายการ 5-7 วันทำการ
                </p>
              </div>

              <div className="flex flex-col gap-3 pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-5 bg-rose-500 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-rose-600 transition-all shadow-xl shadow-rose-500/20 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Send size={18} />
                  )}
                  ส่งคำขอคืนเงิน
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="w-full py-4 bg-white text-slate-400 rounded-2xl font-black uppercase tracking-widest hover:bg-slate-50 transition-all"
                >
                  ยกเลิก
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
