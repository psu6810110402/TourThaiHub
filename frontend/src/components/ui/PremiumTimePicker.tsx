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
  
  // Local state for manual input to prevent padding blocks during typing
  const [localH, setLocalH] = useState(selectedHour);
  const [localM, setLocalM] = useState(selectedMinute);

  useEffect(() => {
    if (isOpen) {
      setLocalH(selectedHour);
      setLocalM(selectedMinute);
    }
  }, [isOpen, selectedHour, selectedMinute]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleTimeChange = (h: string, m: string, isFinal = false) => {
    const formattedH = isFinal ? h.padStart(2, "0") : h;
    const formattedM = isFinal ? m.padStart(2, "0") : m;
    
    setLocalH(h);
    setLocalM(m);

    // Only update parent if we have valid digits or it's empty
    if (h.length === 2 || isFinal || h === "") {
      onChange(`${h.padStart(2, "0")}:${m.padStart(2, "0")}`);
    }
  };

  const handleManualChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val.length <= 5) {
      onChange(val);
    }
  };

  const ClockFace = ({ type }: { type: "hours" | "minutes" }) => {
    const itemsOuter = type === "hours" 
      ? [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] 
      : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
    
    // Add inner ring for 24-hour support
    const itemsInner = type === "hours" ? [0, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23] : [];
    
    const h = parseInt(selectedHour);
    const m = parseInt(selectedMinute);
    
    // Determine which ring is active
    const isInner = type === "hours" && (h > 12 || h === 0);
    const displayValue = type === "hours" ? (isInner ? h : h) : m;
    
    const angle = ((type === "hours" ? (h % 12) : m) / (type === "hours" ? 12 : 60)) * 360;
    const handLength = type === "hours" ? (isInner ? "25%" : "35%") : "45%";

    return (
      <div className="relative w-64 h-64 bg-slate-50/50 rounded-full mx-auto flex items-center justify-center border border-slate-100 shadow-inner group">
        {/* Clock center */}
        <div className="absolute w-2 h-2 bg-teal-500 rounded-full z-20" />
        
        {/* Hands */}
        <motion.div 
          className="absolute bottom-1/2 left-1/2 w-1 bg-teal-500 origin-bottom z-10 rounded-full"
          style={{ height: handLength }}
          animate={{ rotate: angle }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
          <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-4 h-4 bg-teal-500 rounded-full shadow-lg shadow-teal-500/30" />
        </motion.div>

        {/* Numbers Outer */}
        {itemsOuter.map((num, i) => {
          const rotation = (i * 30);
          const active = (type === "hours" && !isInner && h === num) || 
                         (type === "minutes" && m === num);
          
          return (
            <button
              key={`outer-${num}`}
              type="button"
              onClick={() => {
                if (type === "hours") {
                  handleTimeChange(num.toString(), selectedMinute, true);
                  setMode("minutes");
                } else {
                  handleTimeChange(selectedHour, num.toString(), true);
                }
              }}
              className="absolute w-10 h-10 flex items-center justify-center rounded-full transition-all z-20"
              style={{
                transform: `rotate(${rotation}deg) translateY(-102px) rotate(-${rotation}deg)`
              }}
            >
              <span className={`text-[13px] font-bold transition-all ${active ? "text-teal-600 scale-125" : "text-slate-400 group-hover:text-slate-600"}`}>
                {num.toString().padStart(2, "0")}
              </span>
            </button>
          );
        })}

        {/* Numbers Inner (Hours Only) */}
        {type === "hours" && itemsInner.map((num, i) => {
          const rotation = (i * 30);
          const active = isInner && h === num;
          
          return (
            <button
              key={`inner-${num}`}
              type="button"
              onClick={() => {
                handleTimeChange(num.toString(), selectedMinute);
                setMode("minutes");
              }}
              className="absolute w-9 h-9 flex items-center justify-center rounded-full transition-all z-20"
              style={{
                transform: `rotate(${rotation}deg) translateY(-70px) rotate(-${rotation}deg)`
              }}
            >
              <span className={`text-[11px] font-bold transition-all ${active ? "text-teal-600 scale-125 font-black" : "text-slate-300 group-hover:text-slate-500"}`}>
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
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1 flex items-center gap-1">
          <ClockIcon className="w-3.5 h-3.5" />
          {label}
        </label>
      )}

      <div className="relative group cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
        <ClockIcon className={`w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${isOpen || value ? "text-teal-500" : "text-slate-300"}`} />
        <input
          type="text"
          readOnly
          placeholder={placeholder}
          value={value}
          className={`w-full pl-10 pr-4 py-3.5 rounded-2xl bg-white border transition-all cursor-pointer font-bold text-sm outline-none shadow-sm
            ${isOpen ? "border-teal-500/30 ring-4 ring-teal-500/10 text-slate-700" : "border-slate-100 hover:border-teal-500/20 text-slate-600"}
          `}
        />
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
            className={`absolute top-full mt-3 bg-white/95 backdrop-blur-xl rounded-[2.5rem] p-8 shadow-[0_25px_60px_rgba(0,0,0,0.15)] border border-slate-100/50 z-[100] w-[320px] ${
              align === "right" ? "right-0" : "left-0"
            }`}
          >
            <div className="flex flex-col items-center gap-8">
              {/* Tabs */}
              <div className="flex bg-slate-100/50 p-1.5 rounded-2xl w-full">
                <button 
                  type="button"
                  onClick={() => setMode("hours")}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${mode === "hours" ? "bg-white text-teal-600 shadow-sm" : "text-slate-400"}`}
                >
                  ชั่วโมง
                </button>
                <button 
                  type="button"
                  onClick={() => setMode("minutes")}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${mode === "minutes" ? "bg-white text-teal-600 shadow-sm" : "text-slate-400"}`}
                >
                  นาที
                </button>
              </div>

              {/* Clock Face */}
              {!isManual && <ClockFace type={mode} />}

              {/* Manual Input Toggle */}
              <div className="w-full space-y-4">
                <div className="flex items-center justify-between px-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {isManual ? "พิมพ์เวลาด้วยคีย์บอร์ด" : "เลือกเวลาปัจจุบัน"}
                  </p>
                  <button 
                    type="button"
                    onClick={() => setIsManual(!isManual)}
                    className={`p-2 rounded-xl transition-all ${isManual ? "bg-teal-500 text-white" : "bg-slate-50 text-slate-400 hover:bg-teal-50"}`}
                  >
                    <Keyboard className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-center gap-3">
                  <div className="flex items-center gap-2 bg-slate-50/50 p-4 rounded-[2rem] border border-slate-100">
                    <input 
                      type="text" 
                      maxLength={2}
                      placeholder="00"
                      value={localH}
                      onChange={(e) => {
                        const v = e.target.value.replace(/\D/g, "");
                        if (v === "" || (parseInt(v) >= 0 && parseInt(v) <= 23)) {
                          handleTimeChange(v, localM);
                        }
                      }}
                      onBlur={() => handleTimeChange(localH, localM, true)}
                      className="w-16 h-16 bg-white border-2 border-transparent focus:border-teal-500/30 rounded-[1.25rem] text-center text-3xl font-black text-slate-800 shadow-sm focus:shadow-md transition-all outline-none"
                    />
                    <span className="text-2xl font-black text-slate-300">:</span>
                    <input 
                      type="text" 
                      maxLength={2}
                      placeholder="00"
                      value={localM}
                      onChange={(e) => {
                        const v = e.target.value.replace(/\D/g, "");
                        if (v === "" || (parseInt(v) >= 0 && parseInt(v) <= 59)) {
                          handleTimeChange(localH, v);
                        }
                      }}
                      onBlur={() => handleTimeChange(localH, localM, true)}
                      className="w-16 h-16 bg-white border-2 border-transparent focus:border-teal-500/30 rounded-[1.25rem] text-center text-3xl font-black text-slate-800 shadow-sm focus:shadow-md transition-all outline-none"
                    />
                  </div>
                </div>
              </div>

              <button 
                type="button"
                onClick={() => {
                  handleTimeChange(localH, localM, true);
                  setIsOpen(false);
                }}
                className="w-full py-4.5 bg-slate-900 text-white rounded-[1.5rem] text-[13px] font-bold hover:bg-teal-600 transition-all shadow-xl shadow-slate-900/10 active:scale-[0.98]"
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
