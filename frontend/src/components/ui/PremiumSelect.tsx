// components/ui/PremiumSelect.tsx
import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Check, Search, X } from "lucide-react";

export interface PremiumSelectOption {
  label: string;
  value: string;
}

interface PremiumSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: PremiumSelectOption[];
  placeholder?: string;
  className?: string;
  searchable?: boolean;
}

export function PremiumSelect({ value, onChange, options, placeholder = "Select...", className = "", searchable = false }: PremiumSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const filteredOptions = searchable 
    ? options.filter(opt => opt.label.toLowerCase().includes(searchQuery.toLowerCase()))
    : options;

  return (
    <div className={`relative min-w-[200px] ${className}`} ref={containerRef}>
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            setIsOpen(!isOpen);
            setSearchQuery("");
          }}
          className={`w-full flex items-center justify-between px-5 py-3.5 rounded-2xl bg-slate-50 border transition-all text-sm font-bold ${isOpen
            ? "border-teal-500/30 bg-white shadow-[0_4px_20px_rgba(20,184,166,0.1)] ring-4 ring-teal-500/10 text-teal-700"
            : "border-slate-100/80 text-slate-600 hover:bg-slate-100/50 hover:border-slate-200"
            }`}
        >
          <span className="truncate pr-10">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <div className="absolute right-5 top-1/2 -translate-y-1/2 flex items-center gap-2">
            {value && (
              <div 
                onClick={(e) => {
                  e.stopPropagation();
                  onChange("");
                  setIsOpen(false);
                }}
                className="p-1 hover:bg-slate-200 rounded-full transition-colors text-slate-400 hover:text-rose-500"
              >
                <X className="w-3.5 h-3.5" />
              </div>
            )}
            <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${isOpen ? "rotate-180 text-teal-500" : "text-slate-400"}`} />
          </div>
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute z-50 w-full mt-2 bg-white/95 backdrop-blur-xl border border-slate-100 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.08)] overflow-hidden"
          >
            {searchable && (
              <div className="p-3 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  autoFocus
                  placeholder="ค้นหา..."
                  className="bg-transparent border-none outline-none text-sm font-bold w-full placeholder:text-slate-400"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            )}
            <div className="max-h-60 overflow-y-auto p-2 scrollbar-hide">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      onChange(option.value);
                      setIsOpen(false);
                      setSearchQuery("");
                    }}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all ${value === option.value
                      ? "bg-teal-50 text-teal-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                  >
                    <span className="truncate">{option.label}</span>
                    {value === option.value && <Check className="w-4 h-4 text-teal-500 flex-shrink-0 ml-3" />}
                  </button>
                ))
              ) : (
                <div className="p-4 text-center text-xs text-slate-400 font-bold uppercase tracking-wider">
                  ไม่พบข้อมูล
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
