"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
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
}: ConfirmationModalProps) {
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (!isOpen) {
      setReason("");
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
      icon: X,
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
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl overflow-hidden"
          >
            <div className="p-8">
              <div className="flex flex-col items-center text-center">
                <div className={`p-4 ${config.bg} ${config.color} rounded-2xl mb-6`}>
                  <IconComponent className="w-8 h-8" />
                </div>
                
                <h3 className="text-2xl font-black text-slate-900 mb-2">{title}</h3>
                <p className="text-slate-500 font-medium mb-8 leading-relaxed">
                  {description}
                </p>

                {showInput && (
                  <div className="w-full mb-8">
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder={inputPlaceholder}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 transition-all outline-none resize-none min-h-[100px] text-sm font-medium"
                    />
                    {isRequired && !reason.trim() && (
                      <p className="text-[10px] text-rose-500 font-bold uppercase tracking-wider mt-2 text-left px-2">
                        * จำเป็นต้องระบุเหตุผล
                      </p>
                    )}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3 w-full">
                  <button
                    disabled={isLoading}
                    onClick={onClose}
                    className="flex-1 px-6 py-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-black text-xs uppercase tracking-widest rounded-2xl transition-all disabled:opacity-50"
                  >
                    {cancelText}
                  </button>
                  <button
                    disabled={isLoading || (showInput && isRequired && !reason.trim())}
                    onClick={() => onConfirm(reason)}
                    className={`flex-1 px-6 py-4 ${config.btn} text-white font-black text-xs uppercase tracking-widest rounded-2xl transition-all shadow-lg disabled:opacity-50 flex items-center justify-center gap-2`}
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : confirmText}
                  </button>
                </div>
              </div>
            </div>

            {/* Close Button */}
            {!isLoading && (
              <button
                onClick={onClose}
                className="absolute top-6 right-6 p-2 text-slate-300 hover:text-slate-500 hover:bg-slate-50 rounded-xl transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
