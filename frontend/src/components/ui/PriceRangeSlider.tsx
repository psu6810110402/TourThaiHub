"use client";

import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";

interface PriceRangeSliderProps {
  min: number;
  max: number;
  step?: number;
  value: [number, number];
  onValueChange: (value: [number, number]) => void;
  className?: string;
}

export function PriceRangeSlider({
  min,
  max,
  step = 100,
  value,
  onValueChange,
  className,
}: PriceRangeSliderProps) {
  const [localValue, setLocalValue] = React.useState<number[]>(value);

  // Sync internal state with external value (e.g., on reset)
  React.useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleValueChange = (newVal: number[]) => {
    setLocalValue(newVal);
    onValueChange(newVal as [number, number]);
  };

  return (
    <div className={cn("w-full py-4", className)}>
      <SliderPrimitive.Root
        className="relative flex items-center select-none touch-none w-full h-5"
        value={localValue}
        max={max}
        min={min}
        step={step}
        onValueChange={handleValueChange}
      >
        <SliderPrimitive.Track className="bg-gray-100 relative grow rounded-full h-[4px]">
          <SliderPrimitive.Range className="absolute bg-[#00A99D] rounded-full h-full" />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb
          className="block w-5 h-5 bg-white border-2 border-[#00A99D] shadow-lg rounded-full hover:scale-110 focus:outline-none transition-transform cursor-grab active:cursor-grabbing"
          aria-label="Minimum price"
        />
        <SliderPrimitive.Thumb
          className="block w-5 h-5 bg-white border-2 border-[#00A99D] shadow-lg rounded-full hover:scale-110 focus:outline-none transition-transform cursor-grab active:cursor-grabbing"
          aria-label="Maximum price"
        />
      </SliderPrimitive.Root>
      <div className="flex justify-between mt-4">
        <div className="flex flex-col">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">เริ่มต้น</span>
          <span className="text-sm font-black text-gray-900">฿{localValue[0].toLocaleString()}</span>
        </div>
        <div className="flex flex-col text-right">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">สูงสุด</span>
          <span className="text-sm font-black text-gray-900">฿{localValue[1].toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
}

