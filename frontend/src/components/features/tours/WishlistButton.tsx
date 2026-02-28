'use client'; // จำเป็นต้องใช้ เพราะมีการใช้ state และ click event

import { useState } from 'react';
import { Heart } from 'lucide-react';

export default function WishlistButton() {
    // จำลองสถานะ: false = ยังไม่บันทึก, true = บันทึกแล้ว
    const [isSaved, setIsSaved] = useState(false);

    const toggleWishlist = () => {
        // ในอนาคต ตรงนี้จะมีการยิง API ไปบอก Backend
        setIsSaved(!isSaved);
    };

    return (
        <button
            onClick={toggleWishlist}
            className={`
        group flex items-center gap-2.5 px-6 py-2.5 rounded-full border transition-all duration-300 shadow-sm
        ${isSaved
                    ? 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100 hover:border-rose-300'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                }
      `}
        >
            <Heart
                className={`
          w-5 h-5 transition-all duration-500 ease-out
          ${isSaved
                        ? 'fill-rose-500 stroke-rose-500 scale-110'
                        : 'fill-none stroke-current group-hover:scale-110'
                    }
        `}
            />
            <span className="font-semibold text-sm select-none">
                {isSaved ? 'บันทึกแล้ว' : 'บันทึกทัวร์'}
            </span>
        </button>
    );
}