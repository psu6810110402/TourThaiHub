// components/ui/PremiumDatePicker.tsx
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';

interface PremiumDatePickerProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  align?: "left" | "right";
}

export function PremiumDatePicker({
  label,
  value,
  onChange,
  placeholder = "เลือกวันที่",
  className = "",
  align = "left",
}: PremiumDatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const containerRef = useRef<HTMLDivElement>(null);

  // Parse current value for calendar selection
  const selectedDate = value ? new Date(value) : null;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const handleDateSelect = (day: number) => {
    // Return ISO format string YYYY-MM-DD
    const date = new Date(Date.UTC(currentMonth.getFullYear(), currentMonth.getMonth(), day));
    onChange(date.toISOString().split('T')[0]);
    setIsOpen(false);
  };

  // Thai Month Names
  const thMonths = [
    "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
    "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
  ];

  const thDays = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];

  const displayDate = selectedDate
    ? `${selectedDate.getDate()} ${thMonths[selectedDate.getMonth()]} ${selectedDate.getFullYear() + 543}`
    : "";

  return (
    <div className={`relative flex flex-col gap-2 ${className}`} ref={containerRef}>
      {label && (
        <label className="text-sm font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
          <CalendarIcon className="w-3.5 h-3.5" />
          {label}
        </label>
      )}

      <div
        className="relative group cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        <CalendarIcon className={`w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${isOpen || value ? 'text-teal-500' : 'text-slate-400'}`} />
        <input
          type="text"
          readOnly
          placeholder={placeholder}
          value={displayDate}
          className={`w-full pl-10 pr-4 py-3.5 rounded-2xl bg-slate-50 border transition-all cursor-pointer font-bold text-sm outline-none
            ${isOpen
              ? 'bg-white border-teal-500/30 ring-4 ring-teal-500/10 text-slate-700'
              : 'border-slate-100 hover:border-teal-500/30 text-slate-600'
            }
          `}
        />
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
            className={`absolute top-full mt-3 w-[320px] bg-white rounded-3xl p-5 shadow-[0_10px_40px_rgba(0,0,0,0.08)] border border-slate-100 z-50 origin-top ${
              align === "right" ? "right-0" : "left-0"
            }`}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4 px-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrevMonth();
                }}
                className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-50 text-slate-400 hover:text-teal-600 hover:bg-teal-50 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="font-black text-slate-700 text-[15px]">
                {thMonths[currentMonth.getMonth()]} {currentMonth.getFullYear() + 543}
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNextMonth();
                }}
                className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-50 text-slate-400 hover:text-teal-600 hover:bg-teal-50 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Days Header */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {thDays.map(day => (
                <div key={day} className="text-center text-[11px] font-black text-slate-300 uppercase py-1">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                <div key={`empty-${i}`} className="h-10" />
              ))}

              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const isSelected = selectedDate?.getDate() === day &&
                  selectedDate?.getMonth() === currentMonth.getMonth() &&
                  selectedDate?.getFullYear() === currentMonth.getFullYear();
                const isToday = new Date().getDate() === day &&
                  new Date().getMonth() === currentMonth.getMonth() &&
                  new Date().getFullYear() === currentMonth.getFullYear();

                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleDateSelect(day)}
                    className={`
                      h-10 rounded-xl flex items-center justify-center text-sm font-bold transition-all relative outline-none
                      ${isSelected
                        ? 'bg-teal-500 text-white shadow-md shadow-teal-500/20 z-10'
                        : isToday
                          ? 'bg-slate-100 text-teal-600 hover:bg-slate-200'
                          : 'text-slate-600 hover:bg-slate-50'
                      }
                    `}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
