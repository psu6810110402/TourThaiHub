import React, { useState, useRef, useEffect } from "react";
import { Clock as ClockIcon, Keyboard } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface PremiumTimePickerProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  align?: "left" | "right";
}

export function PremiumTimePicker({
  label,
  value,
  onChange,
  placeholder = "00:00",
  className = "",
  align = "left",
}: PremiumTimePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"hours" | "minutes">("hours");
  const [isManual, setIsManual] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const [selectedHour, selectedMinute] = value ? value.split(":") : ["00", "00"];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleTimeChange = (h: string, m: string) => {
    onChange(`${h.padStart(2, "0")}:${m.padStart(2, "0")}`);
  };

  const handleManualChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val.length <= 5) {
      onChange(val);
    }
  };

  const ClockFace = ({ type }: { type: "hours" | "minutes" }) => {
    const items = type === "hours" 
      ? [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] 
      : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
    
    const currentValue = type === "hours" ? parseInt(selectedHour) % 12 : parseInt(selectedMinute);
    const angle = (currentValue / (type === "hours" ? 12 : 60)) * 360;

    return (
      <div className="relative w-64 h-64 bg-slate-50 rounded-full mx-auto flex items-center justify-center border border-slate-100 shadow-inner group">
        {/* Clock center */}
        <div className="absolute w-2 h-2 bg-teal-500 rounded-full z-20" />
        
        {/* Hands */}
        <motion.div 
          className="absolute bottom-1/2 left-1/2 w-1 bg-teal-500 origin-bottom z-10 rounded-full"
          style={{ height: type === "hours" ? "35%" : "45%" }}
          animate={{ rotate: angle }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
          <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-4 h-4 bg-teal-500 rounded-full shadow-lg shadow-teal-500/30" />
        </motion.div>

        {/* Numbers */}
        {items.map((num, i) => {
          const rotation = (i * 30);
          const active = (type === "hours" && parseInt(selectedHour) % 12 === (num % 12)) || 
                         (type === "minutes" && parseInt(selectedMinute) === num);
          
          return (
            <button
              key={num}
              type="button"
              onClick={() => {
                if (type === "hours") {
                  handleTimeChange(num.toString(), selectedMinute);
                  setMode("minutes");
                } else {
                  handleTimeChange(selectedHour, num.toString());
                  setIsOpen(false);
                }
              }}
              className="absolute w-10 h-10 flex items-center justify-center rounded-full transition-all"
              style={{
                transform: `rotate(${rotation}deg) translateY(-105px) rotate(-${rotation}deg)`
              }}
            >
              <span className={`text-sm font-black transition-colors ${active ? "text-teal-600 scale-125" : "text-slate-400 group-hover:text-slate-600"}`}>
                {num.toString().padStart(2, "0")}
              </span>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className={`relative flex flex-col gap-2 ${className}`} ref={containerRef}>
      {label && (
        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1">
          <ClockIcon className="w-3.5 h-3.5" />
          {label}
        </label>
      )}

      <div className="relative group cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
        <ClockIcon className={`w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${isOpen || value ? "text-teal-500" : "text-slate-400"}`} />
        <input
          type="text"
          readOnly
          placeholder={placeholder}
          value={value}
          className={`w-full pl-10 pr-4 py-3.5 rounded-2xl bg-slate-50 border transition-all cursor-pointer font-bold text-sm outline-none
            ${isOpen ? "bg-white border-teal-500/30 ring-4 ring-teal-500/10 text-slate-700" : "border-slate-100 hover:border-teal-500/30 text-slate-600"}
          `}
        />
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
            className={`absolute top-full mt-3 bg-white/95 backdrop-blur-xl rounded-[2.5rem] p-8 shadow-[0_25px_60px_rgba(0,0,0,0.12)] border border-slate-100 z-[100] w-[320px] ${
              align === "right" ? "right-0" : "left-0"
            }`}
          >
            <div className="flex flex-col items-center gap-8">
              {/* Tabs */}
              <div className="flex bg-slate-100 p-1.5 rounded-2xl w-full">
                <button 
                  type="button"
                  onClick={() => setMode("hours")}
                  className={`flex-1 py-2 rounded-xl text-xs font-black transition-all ${mode === "hours" ? "bg-white text-teal-600 shadow-sm" : "text-slate-400"}`}
                >
                  ชั่วโมง
                </button>
                <button 
                  type="button"
                  onClick={() => setMode("minutes")}
                  className={`flex-1 py-2 rounded-xl text-xs font-black transition-all ${mode === "minutes" ? "bg-white text-teal-600 shadow-sm" : "text-slate-400"}`}
                >
                  นาที
                </button>
              </div>

              {/* Clock Face */}
              {!isManual && <ClockFace type={mode} />}

              {/* Manual Input Toggle */}
              <div className="w-full space-y-4">
                <div className="flex items-center justify-between px-2">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    {isManual ? "พิมพ์เวลา" : "เลือกเวลาปัจจุบัน"}
                  </p>
                  <button 
                    type="button"
                    onClick={() => setIsManual(!isManual)}
                    className="p-2 bg-slate-50 rounded-xl text-slate-400 hover:text-teal-500 transition-colors"
                  >
                    <Keyboard className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-center gap-3">
                  <div className="flex items-baseline gap-1">
                    <input 
                      type="text" 
                      maxLength={2}
                      value={selectedHour}
                      onChange={(e) => handleTimeChange(e.target.value.replace(/\D/g, ""), selectedMinute)}
                      className="w-14 h-14 bg-slate-50 border-none rounded-2xl text-center text-2xl font-black text-slate-900 focus:bg-teal-50 focus:ring-0 transition-all"
                    />
                    <span className="text-2xl font-black text-slate-300">:</span>
                    <input 
                      type="text" 
                      maxLength={2}
                      value={selectedMinute}
                      onChange={(e) => handleTimeChange(selectedHour, e.target.value.replace(/\D/g, ""))}
                      className="w-14 h-14 bg-slate-50 border-none rounded-2xl text-center text-2xl font-black text-slate-900 focus:bg-teal-50 focus:ring-0 transition-all"
                    />
                  </div>
                </div>
              </div>

              <button 
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-full py-4 bg-slate-900 text-white rounded-2xl text-sm font-black hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20"
              >
                ยืนยันเวลา
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
