"use client";

import { Gift, Loader2, Sparkles, XCircle } from "lucide-react";
import { useState } from "react";

interface PromoInputProps {
  initialCode?: string;
  discount?: number;
  isLoading?: boolean;
  error?: string | null;
  onApply: (code: string) => void;
  onCancel?: () => void;
}

export function PromoInput({
  initialCode = "",
  discount = 0,
  isLoading = false,
  error = null,
  onApply,
  onCancel,
}: PromoInputProps) {
  const [code, setCode] = useState(initialCode);

  const isApplied = discount > 0 && !error;

  return (
    <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 space-y-4">
      <div className="flex items-center gap-3 text-[#1E293B] ml-1">
        <Gift size={18} className="text-[#F59E0B]" />
        <span className="font-bold text-sm uppercase tracking-widest">
          โค้ดส่วนลด
        </span>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            disabled={isApplied || isLoading}
            placeholder="กรอกโค้ดส่วนลด"
            data-testid="promo-input"
            className={`w-full bg-white border-none p-5 rounded-2xl font-bold text-[#1E293B] outline-none focus:ring-4 transition-all placeholder:text-[#CBD5E1] shadow-sm 
              ${isApplied ? "opacity-70" : "focus:ring-[#10B981]/10"}
              ${error ? "ring-2 ring-red-500/50" : ""}
            `}
          />
        </div>

        {isApplied ? (
          <button
            type="button"
            onClick={onCancel}
            data-testid="promo-cancel-btn"
            className="px-8 bg-slate-200 text-slate-600 rounded-2xl font-black uppercase tracking-widest hover:bg-slate-300 transition-all active:scale-95 flex items-center gap-2"
          >
            ยกเลิกโค้ด
          </button>
        ) : (
          <button
            type="button"
            disabled={!code || isLoading}
            data-testid="promo-apply-btn"
            className={`px-10 rounded-2xl font-black uppercase tracking-widest transition-all shadow-lg active:scale-95 flex items-center justify-center min-w-[140px]
              ${
                !code || isLoading
                  ? "bg-slate-300 text-white cursor-not-allowed shadow-none"
                  : "bg-[#10B981] text-white hover:bg-[#059669] shadow-emerald-500/10"
              }
            `}
            onClick={() => onApply(code)}
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              "ใช้โค้ด"
            )}
          </button>
        ) }
      </div>

      {error && (
        <div className="flex items-center gap-2 text-red-500 ml-2 animate-in fade-in slide-in-from-top-1">
          <XCircle size={14} />
          <span className="text-xs font-bold" data-testid="promo-error">
            {error || "โค้ดส่วนลดไม่ถูกต้องหรือหมดอายุ"}
          </span>
        </div>
      )}

      {isApplied && (
        <div className="flex items-center gap-2 text-emerald-600 animate-bounce ml-2">
          <Sparkles size={14} />
          <span className="text-xs font-black uppercase" data-testid="promo-success">
            ✓ ยินดีด้วย! คุณประหยัดไป ฿{discount.toLocaleString()}
          </span>
        </div>
      )}
    </div>
  );
}
