import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, AlertCircle, Loader2, ShieldAlert } from "lucide-react";
import { useEffect, useState } from "react";

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason?: string) => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  type?: "success" | "danger" | "warning" | "info";
  isLoading?: boolean;
  showInput?: boolean;
  inputPlaceholder?: string;
  isRequired?: boolean;
  requireCode?: boolean;
  verificationCode?: string;
}

export function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "ยืนยัน",
  cancelText = "ยกเลิก",
  type = "info",
  isLoading = false,
  showInput = false,
  inputPlaceholder = "ระบุเหตุผล...",
  isRequired = false,
  requireCode = false,
  verificationCode = "",
}: ConfirmationModalProps) {
  const [reason, setReason] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [isShaking, setIsShaking] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setReason("");
      setCodeInput("");
      setIsShaking(false);
    }
  }, [isOpen]);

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

  const config = {
    success: {
      icon: CheckCircle2,
      color: "text-emerald-500",
      bg: "bg-emerald-50",
      btn: "bg-emerald-500 hover:bg-emerald-600 shadow-emerald-200",
    },
    danger: {
      icon: ShieldAlert,
      color: "text-rose-500",
      bg: "bg-rose-50",
      btn: "bg-rose-500 hover:bg-rose-600 shadow-rose-200",
    },
    warning: {
      icon: AlertCircle,
      color: "text-amber-500",
      bg: "bg-amber-50",
      btn: "bg-amber-500 hover:bg-amber-600 shadow-amber-200",
    },
    info: {
      icon: AlertCircle,
      color: "text-blue-500",
      bg: "bg-blue-50",
      btn: "bg-blue-500 hover:bg-blue-600 shadow-blue-200",
    },
  }[type];

  const IconComponent = config.icon;

  const isConfirmDisabled = 
    isLoading || 
    (showInput && isRequired && !reason.trim()) || 
    (requireCode && codeInput !== verificationCode);

  const handleConfirm = () => {
    if (requireCode && codeInput !== verificationCode) {
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
      return;
    }
    onConfirm(reason);
  };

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
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ 
              opacity: 1, 
              scale: 1, 
              y: 0,
              x: isShaking ? [0, -10, 10, -10, 10, 0] : 0
            }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-md bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100"
          >
            <div className="p-8 sm:p-10">
              <div className="flex flex-col items-center text-center">
                <div className={`p-5 ${config.bg} ${config.color} rounded-[2rem] mb-6 shadow-inner`}>
                  <IconComponent className="w-10 h-10" />
                </div>
                
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mb-3 tracking-tight">{title}</h3>
                <p className="text-slate-500 font-medium mb-8 leading-relaxed px-2">
                  {description}
                </p>

                {showInput && (
                  <div className="w-full mb-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2 block text-left">
                        เหตุผล / รายละเอียดเพิ่มเติม
                      </label>
                      <textarea
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder={inputPlaceholder}
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-[1.5rem] focus:bg-white focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 transition-all outline-none resize-none min-h-[100px] text-sm font-medium"
                      />
                    </div>
                    {isRequired && !reason.trim() && (
                      <p className="text-[10px] text-rose-500 font-bold uppercase tracking-wider mt-2 text-left px-4">
                        * จำเป็นต้องระบุเหตุผลที่ชัดเจน
                      </p>
                    )}
                  </div>
                )}

                {requireCode && (
                  <div className="w-full mb-8 space-y-4">
                    <div className="bg-rose-50/50 border border-rose-100 rounded-[2rem] p-6">
                      <p className="text-[11px] font-black text-rose-400 uppercase tracking-widest mb-4">
                        เพื่อยืนยันการลบ กรุณาพิมพ์รหัสต่อไปนี้ให้ถูกต้อง
                      </p>
                      <div className="bg-white border-2 border-slate-100 rounded-2xl py-3 px-6 inline-block shadow-sm">
                        <span className="text-3xl font-black text-rose-600 tracking-[0.3em] font-mono">
                          {verificationCode}
                        </span>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={codeInput}
                        onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                        placeholder={`พิมพ์รหัส ${verificationCode.length} หลักที่นี่`}
                        className="w-full px-6 py-5 bg-white border-2 border-slate-100 rounded-[1.5rem] text-center text-xl font-black text-slate-900 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/5 transition-all outline-none placeholder:text-slate-300 placeholder:font-bold placeholder:text-sm"
                        maxLength={verificationCode.length}
                      />
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-4 w-full pt-4 border-t border-slate-50">
                  <button
                    disabled={isLoading}
                    onClick={onClose}
                    className="flex-1 px-8 py-4 bg-slate-50 hover:bg-slate-100 text-slate-500 font-black text-xs uppercase tracking-widest rounded-2xl transition-all disabled:opacity-50 active:scale-95"
                  >
                    {cancelText}
                  </button>
                  <button
                    disabled={isConfirmDisabled}
                    onClick={handleConfirm}
                    className={`flex-[1.5] px-8 py-4 ${config.btn} text-white font-black text-xs uppercase tracking-widest rounded-2xl transition-all shadow-xl disabled:opacity-30 disabled:grayscale disabled:cursor-not-allowed flex items-center justify-center gap-3 active:scale-95`}
                  >
                    {isLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        {confirmText}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Close Button */}
            {!isLoading && (
              <button
                onClick={onClose}
                className="absolute top-8 right-8 p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
              >
                <X className="w-6 h-6" />
              </button>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
