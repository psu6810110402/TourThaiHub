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
    const r1 = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; // AM / Normal
    const r2 = [0, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]; // PM / 24h
    
    const h = parseInt(selectedHour);
    const m = parseInt(selectedMinute);
    
    // Logic for dynamic swapping: Which group is "outer"?
    const isR2Active = h === 0 || h > 12;
    
    // Hand angles
    const hourAngle = ((h % 12) / 12) * 360 + (m / 60) * 30;
    const minuteAngle = (m / 60) * 360;

    // Radius constants
    const RAD_OUTER = 110;
    const RAD_INNER = 72;

    return (
      <div className="relative w-72 h-72 bg-white rounded-full mx-auto flex items-center justify-center border-4 border-slate-900/5 shadow-[0_20px_50px_rgba(0,0,0,0.1),inset_0_2px_15px_rgba(0,0,0,0.05)] group">
        {/* Minute Ticks (Physical clock look) */}
        {[...Array(60)].map((_, i) => (
          <div 
            key={`tick-${i}`}
            className={`absolute w-0.5 rounded-full ${i % 5 === 0 ? "h-3 bg-slate-300" : "h-1.5 bg-slate-200"}`}
            style={{
              transform: `rotate(${i * 6}deg) translateY(-132px)`
            }}
          />
        ))}

        {/* Separator Ring */}
        <div className="absolute w-[176px] h-[176px] border border-slate-100 rounded-full z-0" />

        {/* Hands */}
        {/* Hour Hand (Thicker, Shorter) */}
        <motion.div 
          className={`absolute bottom-1/2 left-1/2 -translate-x-1/2 w-2 origin-bottom z-10 rounded-full transition-colors duration-300
            ${mode === "hours" ? "bg-teal-500 shadow-[0_0_15px_rgba(20,184,166,0.3)]" : "bg-slate-300 opacity-40"}
          `}
          style={{ height: "30%" }}
          animate={{ rotate: hourAngle }}
          transition={{ type: "spring", stiffness: 150, damping: 20 }}
        />

        {/* Minute Hand (Thinner, Longer) */}
        <motion.div 
          className={`absolute bottom-1/2 left-1/2 -translate-x-1/2 w-1 origin-bottom z-10 rounded-full transition-colors duration-300
            ${mode === "minutes" ? "bg-teal-500 shadow-[0_0_15px_rgba(20,184,166,0.3)]" : "bg-slate-300 opacity-40"}
          `}
          style={{ height: "42%" }}
          animate={{ rotate: minuteAngle }}
          transition={{ type: "spring", stiffness: 150, damping: 20 }}
        />

        {/* Center Pin */}
        <div className="absolute w-3 h-3 bg-slate-800 rounded-full z-30 shadow-md flex items-center justify-center">
            <div className="w-1 h-1 bg-white rounded-full opacity-50" />
        </div>

        {/* Hours Numbers */}
        {type === "hours" && (
          <>
            {/* AM Range (1-12) */}
            {r1.map((num, i) => {
              const rotation = i * 30;
              const radius = isR2Active ? RAD_INNER : RAD_OUTER;
              const active = h === num;
              
              return (
                <motion.button
                  key={`r1-${num}`}
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    handleTimeChange(num.toString(), selectedMinute, true);
                    setMode("minutes");
                  }}
                  animate={{ 
                    transform: `rotate(${rotation}deg) translateY(-${radius}px) rotate(-${rotation}deg)`,
                    scale: active ? 1.25 : (radius === RAD_OUTER ? 1 : 0.85)
                  }}
                  className="absolute w-10 h-10 flex items-center justify-center rounded-full z-20 transition-colors"
                >
                  <span className={`font-bold transition-all duration-300 ${
                    active ? "text-teal-600 font-black" : 
                    (radius === RAD_OUTER ? "text-slate-800 text-base" : "text-slate-300 text-xs")
                  }`}>
                    {num}
                  </span>
                </motion.button>
              );
            })}

            {/* PM Range (0, 13-23) */}
            {r2.map((num, i) => {
              const rotation = i * 30;
              const radius = isR2Active ? RAD_OUTER : RAD_INNER;
              const active = h === num;
              
              return (
                <motion.button
                  key={`r2-${num}`}
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    handleTimeChange(num.toString(), selectedMinute, true);
                    setMode("minutes");
                  }}
                  animate={{ 
                    transform: `rotate(${rotation}deg) translateY(-${radius}px) rotate(-${rotation}deg)`,
                    scale: active ? 1.25 : (radius === RAD_OUTER ? 1 : 0.8)
                  }}
                  className="absolute w-10 h-10 flex items-center justify-center rounded-full z-20 transition-colors"
                >
                  <span className={`font-bold transition-all duration-300 ${
                    active ? "text-teal-600 font-black" : 
                    (radius === RAD_OUTER ? "text-slate-800 text-base" : "text-slate-300 text-xs")
                  }`}>
                    {num.toString().padStart(2, "0")}
                  </span>
                </motion.button>
              );
            })}
          </>
        )}

        {/* Minutes Numbers */}
        {type === "minutes" && [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((num, i) => {
          const rotation = i * 30;
          const active = m === num;
          
          return (
            <button
              key={`min-${num}`}
              type="button"
              onClick={() => handleTimeChange(selectedHour, num.toString(), true)}
              className="absolute w-10 h-10 flex items-center justify-center rounded-full z-20"
              style={{
                transform: `rotate(${rotation}deg) translateY(-${RAD_OUTER}px) rotate(-${rotation}deg)`
              }}
            >
              <span className={`font-bold transition-all ${active ? "text-teal-600 scale-125 font-black text-lg" : "text-slate-600"}`}>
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
                className="w-full py-4.5 bg-slate-900 text-white rounded-[1.5rem] text-[13px] font-bold hover:bg-teal-600 hover:shadow-2xl hover:shadow-teal-500/20 hover:-translate-y-0.5 transition-all shadow-xl shadow-slate-900/10 active:scale-[0.98]"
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
