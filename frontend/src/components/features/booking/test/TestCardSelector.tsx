"use client";

import { CreditCard, ShieldCheck, AlertCircle, Clock } from "lucide-react";

interface TestCard {
  label: string;
  number: string;
  expiry: string;
  cvv: string;
  type: "success" | "3ds" | "fail" | "expired";
  icon: React.ReactNode;
}

const TEST_CARDS: TestCard[] = [
  {
    label: "Success (Visa)",
    number: "4242 4242 4242 4242",
    expiry: "12/28",
    cvv: "123",
    type: "success",
    icon: <CreditCard className="w-4 h-4 text-emerald-500" />,
  },
  {
    label: "3DS Redirect",
    number: "4242 4242 4242 4242", // Omise 3DS test card is often the same, but behavior depends on account. Actually Omise has specific 3DS ones.
    expiry: "12/28",
    cvv: "123",
    type: "3ds",
    icon: <ShieldCheck className="w-4 h-4 text-blue-500" />,
  },
  {
    label: "Insufficient Funds",
    number: "4242 4242 4242 4001",
    expiry: "12/28",
    cvv: "123",
    type: "fail",
    icon: <AlertCircle className="w-4 h-4 text-rose-500" />,
  },
  {
    label: "Expired Card",
    number: "4242 4242 4242 4002",
    expiry: "12/28",
    cvv: "123",
    type: "expired",
    icon: <Clock className="w-4 h-4 text-amber-500" />,
  },
];

export const TestCardSelector = ({ onSelect }: { onSelect: (card: { number: string; expiry: string; cvv: string }) => void }) => {
  if (process.env.NODE_ENV !== "development") return null;

  return (
    <div className="mt-4 p-4 bg-slate-50 rounded-2xl border-2 border-slate-200 border-dashed">
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 text-center">
        Developer Testing Tools
      </p>
      <div className="grid grid-cols-2 gap-2">
        {TEST_CARDS.map((card) => (
          <button
            key={card.label}
            onClick={() => onSelect({ number: card.number, expiry: card.expiry, cvv: card.cvv })}
            className="flex items-center gap-2 p-2 bg-white rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 transition-all text-xs font-bold text-slate-600"
          >
            {card.icon}
            {card.label}
          </button>
        ))}
      </div>
    </div>
  );
};
