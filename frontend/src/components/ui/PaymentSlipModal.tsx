import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, ShieldAlert, Loader2, CreditCard, ArrowUpRight } from "lucide-react";
import { useEffect } from "react";

interface PaymentSlipModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApprove: () => void;
  onReject: () => void;
  booking: any | null;
  isLoading?: boolean;
}

export function PaymentSlipModal({
  isOpen,
  onClose,
  onApprove,
  onReject,
  booking,
  isLoading = false,
}: PaymentSlipModalProps) {
  // Lock scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!booking) return null;

  const netPrice = booking.netPrice || booking.totalPrice || 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={isLoading ? undefined : onClose}
            className="absolute inset-0 bg-slate-900/80 backdrop-blur-md"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-2xl bg-white rounded-[3.5rem] shadow-[0_32px_128px_rgba(0,0,0,0.3)] overflow-hidden border border-slate-100 flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="p-8 sm:p-10 border-b border-slate-50 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">ตรวจสอบสลิปการชำระเงิน</h3>
                <p className="text-teal-600 font-black text-xs uppercase tracking-[0.2em] mt-1">
                  {booking.bookingCode}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-3 bg-slate-50 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-2xl transition-all active:scale-90"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-10 space-y-8 custom-scrollbar">
              {/* Slip Image */}
              <div className="relative group mx-auto max-w-sm">
                <div className="absolute -inset-4 bg-gradient-to-tr from-teal-500/10 to-blue-500/10 rounded-[3rem] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative bg-slate-50 rounded-[2.5rem] border-4 border-white shadow-xl overflow-hidden aspect-[3/4]">
                  {booking.paymentSlipUrl ? (
                    <img 
                      src={booking.paymentSlipUrl} 
                      className="w-full h-full object-contain cursor-zoom-in" 
                      alt="Slip"
                      onClick={() => window.open(booking.paymentSlipUrl, '_blank')}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-4">
                      <CreditCard className="w-16 h-16 text-slate-200" />
                      <p className="text-slate-400 font-black text-xs uppercase tracking-widest">ไม่พบไฟล์สลิป</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-50/80 rounded-[2rem] p-6 border border-slate-100/50">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">ยอดเงินที่ต้องตรงกัน</span>
                  <div className="text-3xl font-black text-slate-900 tracking-tight">
                    ฿{netPrice.toLocaleString()}
                  </div>
                </div>
                <div className="bg-teal-50/50 rounded-[2rem] p-6 border border-teal-100/30">
                  <span className="text-[10px] font-black text-teal-600/60 uppercase tracking-widest block mb-2">สถานะปัจจุบัน</span>
                  <div className="flex items-center gap-2">
                    <div className="w-2h-2 h-2 bg-teal-500 rounded-full animate-pulse" />
                    <span className="text-lg font-black text-teal-700">
                      {booking.paymentStatus === 'PENDING_VERIFICATION' ? 'รอตรวจสอบสลิป' : 'รอแจ้งโอน'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Booking Context */}
              <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/10 rounded-full blur-3xl" />
                <div className="relative z-10">
                  <span className="text-[10px] font-black text-teal-400 uppercase tracking-[0.2em] block mb-4">ข้อมูลผู้จอง</span>
                  <div className="space-y-4">
                    <div className="flex justify-between items-end border-b border-white/5 pb-4">
                      <p className="text-white font-black text-xl">{booking.user?.firstName || booking.contactName} {booking.user?.lastName || ''}</p>
                      <p className="text-teal-400 font-bold text-xs uppercase tracking-widest">{booking.totalPeople} ที่นั่ง</p>
                    </div>
                    <p className="text-slate-400 text-sm font-medium leading-relaxed italic">
                      "{booking.schedule?.tour?.name || "ไม่ระบุชื่อทัวร์"}"
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="p-8 sm:p-10 border-t border-slate-50 bg-slate-50/30 shrink-0">
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  disabled={isLoading}
                  onClick={onReject}
                  className="flex-1 h-16 bg-rose-50 hover:bg-rose-100 text-rose-500 font-black text-xs uppercase tracking-[0.2em] rounded-[1.5rem] transition-all disabled:opacity-50 active:scale-95 flex items-center justify-center gap-2"
                >
                  ปฏิเสธสลิป
                </button>
                <button
                  disabled={isLoading}
                  onClick={onApprove}
                  className="flex-[2] h-16 bg-teal-500 hover:bg-teal-600 text-white font-black text-xs uppercase tracking-[0.2em] rounded-[1.5rem] transition-all shadow-xl shadow-teal-500/20 disabled:opacity-50 flex items-center justify-center gap-3 active:scale-95 group"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      อนุมัติการจ่าย
                      <CheckCircle2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
