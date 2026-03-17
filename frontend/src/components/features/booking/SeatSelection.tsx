"use client";

import { useBookingStore } from "@/stores/useBookingStore";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, isToday, startOfWeek, endOfWeek, isWithinInterval, isBefore, startOfDay } from "date-fns";
import { th } from "date-fns/locale";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Gift, Sparkles, Users } from "lucide-react";
import { useState, useMemo } from "react";

export const Step2TourSelection = ({ tour }: { tour: any }) => {
  const { setStep, scheduleId, initBooking, totalPeople, promoCode, setPromo, discount, attendees } = useBookingStore();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [inputPromo, setInputPromo] = useState(promoCode);

  // Calendar dates logic
  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth));
    const end = endOfWeek(endOfMonth(currentMonth));
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  // Helper to get day info including range and status
  const getDayInfo = (day: Date) => {
    const today = startOfDay(new Date());
    const dayStart = startOfDay(day);
    const schedules = tour.schedules || [];

    let isStart = false;
    let isEnd = false;
    let isInRange = false;
    let status: 'past' | 'full' | 'available' = 'available';

    for (const sch of schedules) {
      const schStart = startOfDay(new Date(sch.startDate));
      const schEnd = sch.endDate ? startOfDay(new Date(sch.endDate)) : schStart;

      const isSchStart = isSameDay(dayStart, schStart);
      const isSchEnd = isSameDay(dayStart, schEnd);
      const isSchInRange = isWithinInterval(dayStart, { start: schStart, end: schEnd });

      if (isSchInRange) {
        isInRange = true;
        if (isSchStart) isStart = true;
        if (isSchEnd) isEnd = true;

        const isFull = (sch.bookedSeats || 0) >= (sch.maxSeats || 20);
        const isPastDate = isBefore(schStart, today);

        if (isPastDate) status = 'past';
        else if (isFull) status = 'full';
        else status = 'available';
      }
    }

    return { isStart, isEnd, isInRange, status };
  };

  const selectedSchedule = tour.schedules?.find((s: any) => s.id === scheduleId);
  const selectedDate = selectedSchedule ? new Date(selectedSchedule.startDate) : null;

  // Find schedules on a specific day
  const getSchedulesForDay = (day: Date) => {
    return tour.schedules?.filter((s: any) => isSameDay(new Date(s.startDate), day)) || [];
  };

  const handleDayClick = (day: Date) => {
    const schedules = getSchedulesForDay(day);
    if (schedules.length > 0) {
      initBooking(schedules[0].id, schedules[0]);
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-8">
        <h2 className="text-xl font-black text-[#1E293B] flex items-center gap-3">
          <div className="w-2 h-8 bg-emerald-500 rounded-full" />
          วันเดินทางและโค้ดส่วนลด
        </h2>

        {/* Modern Calendar Section */}
        <div className="bg-[#F8FAFC] p-4 md:p-8 rounded-3xl md:rounded-[3rem] border border-[#E2E8F0] shadow-inner space-y-4 md:space-y-6">
          <div className="flex items-center justify-between px-2 md:px-4">
            <button type="button" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="p-2 hover:bg-white rounded-xl transition-all shadow-sm">
              <ChevronLeft size={20} className="text-[#64748B]" />
            </button>
            <h3 className="text-lg font-black text-[#1E293B] uppercase tracking-widest">
              {format(currentMonth, 'MMMM yyyy', { locale: th })}
            </h3>
            <button type="button" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="p-2 hover:bg-white rounded-xl transition-all shadow-sm">
              <ChevronRight size={20} className="text-[#64748B]" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-y-1">
            {['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map((d: string) => (
              <div key={d} className="text-center text-[10px] font-black text-[#94A3B8] uppercase tracking-tighter py-2">{d}</div>
            ))}
            {days.map((day, idx) => {
              const { isStart, isEnd, isInRange, status } = getDayInfo(day);
              const isSelected = selectedDate && isSameDay(selectedDate, day);
              const isCurrentMonth = isSameDay(startOfMonth(day), startOfMonth(currentMonth));
              const isSingleDay = isStart && isEnd;

              return (
                <div key={idx} className={`relative ${!isCurrentMonth ? 'opacity-20 pointer-events-none' : ''}`}>
                  {/* Continuous Highlighter Bar behind cells */}
                  {isInRange && (
                    <div
                      className={`
                        absolute inset-y-0.5 z-0
                        ${isSingleDay ? 'inset-x-1 rounded-xl' :
                          isStart ? 'left-1 right-0 rounded-l-xl' :
                            isEnd ? 'right-1 left-0 rounded-r-xl' :
                              'inset-x-0'}
                        ${isSelected ? 'bg-slate-800/10' :
                          status === 'past' ? 'bg-slate-100' :
                            status === 'full' ? 'bg-rose-50' :
                              'bg-emerald-100/80'}
                        transition-all
                      `}
                    />
                  )}

                  <button
                    type="button"
                    onClick={() => handleDayClick(day)}
                    disabled={!isStart && isCurrentMonth}
                    className={`
                      relative w-full aspect-square flex flex-col items-center justify-center rounded-xl transition-all z-10
                      ${isSelected
                        ? 'bg-[#1E293B] text-white shadow-xl shadow-slate-900/30 scale-105'
                        : isStart
                          ? 'bg-emerald-500 text-white shadow-md shadow-emerald-300/50 hover:shadow-lg'
                          : 'text-[#CBD5E1]'}
                    `}
                  >
                    <span className={`
                      text-sm font-black
                      ${isSelected || isStart ? 'text-white' :
                        isInRange ? 'text-emerald-700' : 'text-[#CBD5E1]'}
                    `}>
                      {format(day, 'd')}
                    </span>

                    {/* Sewing Pin (หมุดเย็บผ้า) at the top-left corner of start day */}
                    {isStart && (
                      <div className="absolute -top-1.5 -left-1.5 z-30 pointer-events-none" style={{ filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.4))' }}>
                        {/* Pin needle going down diagonally - more metallic */}
                        <div className="absolute left-[7px] top-[14px] w-[1px] h-[16px] bg-gradient-to-b from-slate-400 via-slate-200 to-slate-400 rotate-[-12deg]" />

                        {/* Pin head - more glossy/premium */}
                        <div className={`
                          w-[18px] h-[18px] rounded-full border-2 relative
                          ${status === 'available'
                            ? 'bg-gradient-to-br from-rose-400 via-rose-500 to-rose-700 border-rose-300'
                            : status === 'full'
                              ? 'bg-gradient-to-br from-amber-400 via-amber-500 to-amber-700 border-amber-300'
                              : 'bg-gradient-to-br from-slate-300 via-slate-400 to-slate-600 border-slate-200'}
                          ${isSelected ? 'ring-2 ring-white/60 shadow-[0_0_15px_rgba(255,255,255,0.5)]' : ''}
                        `}>
                          {/* Main Reflection/Shine dot */}
                          <div className="w-1.5 h-1.5 bg-white/80 rounded-full absolute top-1 left-1.5 blur-[0.3px]" />
                          {/* Subtle Rim light */}
                          <div className="w-3 h-3 border-t border-white/30 rounded-full absolute inset-[1px]" />
                        </div>
                      </div>
                    )}

                    {/* Small availability dot */}
                    {isStart && status === 'available' && !isSelected && (
                      <div className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Date Rounds */}
        {selectedDate && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="flex items-center gap-3 text-[#1E293B] ml-2">
              <CalendarIcon size={16} className="text-[#94A3B8]" />
              <span className="font-bold text-sm uppercase tracking-widest">รอบที่เปิดให้จองในวันที่ {format(selectedDate, 'dd MMMM', { locale: th })}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {getSchedulesForDay(selectedDate).map((sch: any) => (
                <button
                  key={sch.id}
                  type="button"
                  onClick={() => initBooking(sch.id, sch)}
                  className={`
                     p-4 md:p-6 rounded-2xl md:rounded-[2rem] border-2 transition-all flex items-center justify-between group
                     ${scheduleId === sch.id
                      ? 'border-[#10B981] bg-emerald-50/50 ring-4 ring-emerald-500/5'
                      : 'border-[#F1F5F9] bg-[#F8FAFC] hover:border-emerald-200'}
                   `}
                >
                  <div className="text-left">
                    <p className="text-xs font-black text-[#94A3B8] uppercase tracking-widest mb-1">Price per person</p>
                    <p className="text-2xl font-black text-[#1E293B]">฿{sch.price.toLocaleString()}</p>
                  </div>
                  <div className={`
                      w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all
                      ${scheduleId === sch.id ? 'border-emerald-500 bg-emerald-500' : 'border-[#CBD5E1] background-white'}
                   `}>
                    {scheduleId === sch.id && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Pax Summary Pill */}
        <div className="bg-[#1E293B] py-3 px-8 rounded-full inline-flex items-center gap-3 shadow-lg shadow-slate-900/10">
          <Users size={16} className="text-emerald-400" />
          <span className="text-xs font-black text-white uppercase tracking-[0.2em]">
            {attendees.filter(a => !a.firstName.includes('[เด็กทารก]')).length || totalPeople} ผู้เดินทาง (ไม่รวมเด็กทารก)
          </span>
        </div>

        {/* Promo Section */}
        <div className="bg-slate-50 p-5 md:p-8 rounded-2xl md:rounded-[2.5rem] border border-slate-100 space-y-4">
          <div className="flex items-center gap-3 text-[#1E293B] ml-1">
            <Gift size={18} className="text-[#F59E0B]" />
            <span className="font-bold text-sm uppercase tracking-widest">โค้ดส่วนลด</span>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
            <input
              type="text"
              value={inputPromo}
              onChange={(e) => setInputPromo(e.target.value)}
              placeholder="กรอกโค้ดส่วนลด"
              className="flex-1 bg-white border-none p-4 md:p-5 rounded-xl md:rounded-2xl font-bold text-[#1E293B] outline-none focus:ring-4 focus:ring-[#10B981]/10 transition-all placeholder:text-[#CBD5E1] shadow-sm"
            />
            <button
              type="button"
              className="px-6 md:px-10 py-4 md:py-0 bg-[#10B981] text-white rounded-xl md:rounded-2xl font-black uppercase tracking-widest hover:bg-[#059669] transition-all shadow-lg shadow-emerald-500/10 active:scale-95"
              onClick={() => {
                setPromo(inputPromo, inputPromo ? 500 : 0);
              }}
            >
              ใช้โค้ด
            </button>
          </div>
          {discount > 0 && (
            <div className="flex items-center gap-2 text-emerald-600 animate-bounce ml-2">
              <Sparkles size={14} />
              <span className="text-xs font-black uppercase">✓ ยินดีด้วย! คุณประหยัดไป ฿{discount.toLocaleString()}</span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center pt-8 border-t border-[#F1F5F9]">
        <button
          type="button"
          onClick={() => setStep(1)}
          className="flex items-center justify-center gap-3 px-6 md:px-8 py-4 md:py-5 bg-[#64748B] text-white rounded-xl md:rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-[#475569] transition-all w-full sm:w-auto"
        >
          <ChevronLeft size={18} />
          ย้อนกลับ
        </button>
        <button
          type="button"
          onClick={() => {
            if (scheduleId) setStep(3);
            else alert("กรุณาเลือกวันเดินทาง");
          }}
          className={`
             flex items-center justify-center gap-3 px-8 md:px-12 py-4 md:py-5 rounded-xl md:rounded-2xl font-black text-sm md:text-lg uppercase tracking-widest transition-all w-full sm:w-auto
             ${scheduleId ? 'bg-[#10B981] text-white shadow-xl shadow-emerald-500/20 hover:bg-[#059669]' : 'bg-slate-100 text-[#94A3B8] pointer-events-none'}
          `}
        >
          ถัดไป
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
};