"use client";

import { useState } from "react";
import { PromoInput } from "@/components/features/booking/PromoInput";

export default function PromoTestPage() {
  const [discount, setDiscount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleApply = (code: string) => {
    setIsLoading(true);
    setError(null);
    // Simulated behavior for test
    setTimeout(() => {
      setIsLoading(false);
      if (code === "VALID") {
        setDiscount(500);
      } else {
        setError("โค้ดส่วนลดไม่ถูกต้องหรือหมดอายุ");
      }
    }, 1000);
  };

  const handleCancel = () => {
    setDiscount(0);
    setError(null);
  };

  return (
    <div className="p-20 space-y-10 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold">PromoInput Test Bench</h1>
      
      <section id="test-promo-component">
        <PromoInput
          discount={discount}
          isLoading={isLoading}
          error={error}
          onApply={handleApply}
          onCancel={handleCancel}
        />
      </section>

      <div className="p-4 bg-slate-100 rounded-xl text-xs font-mono">
        <p>Discount: {discount}</p>
        <p>Loading: {isLoading ? "true" : "false"}</p>
        <p>Error: {error || "null"}</p>
      </div>
      
      {/* Controls for manual property testing if needed via Playwright */}
      <div className="flex gap-2">
        <button id="set-error" onClick={() => setError("โค้ดส่วนลดไม่ถูกต้องหรือหมดอายุ")}>Set Error</button>
        <button id="set-success" onClick={() => setDiscount(500)}>Set Success</button>
        <button id="reset" onClick={() => { setDiscount(0); setError(null); setIsLoading(false); }}>Reset</button>
      </div>
    </div>
  );
}
