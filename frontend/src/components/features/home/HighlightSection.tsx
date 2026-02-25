import React from 'react';
import { Star, MapPin, Heart } from 'lucide-react';

export default function HighlightSection() {
    return (
        /* ปรับสีตรงนี้: จากม่วงเข้มไปหาเขียวน้ำทะเล */
        <section className="relative w-full py-24 overflow-hidden bg-gradient-to-r from-[#2e1065] via-[#1e3a8a] to-[#0d9488]">

            {/* เพิ่มแสงฟุ้งๆ (Glow) ด้านหลังเพื่อให้ดูมีมิติ */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-teal-500/20 rounded-full blur-[120px] -mr-40 -mt-40" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px] -ml-40 -mb-40" />

            <div className="container mx-auto px-6 flex flex-col md:flex-row items-center gap-16 relative z-10">

                {/* ฝั่งรูปภาพ Blob ทรงหยดน้ำ */}
                <div className="relative">
                    {/* วงกลมตกแต่งรอบๆ */}
                    <div className="absolute -top-10 -left-10 w-16 h-16 bg-teal-400/30 rounded-full blur-xl animate-pulse" />
                    <div className="absolute top-20 -right-6 w-12 h-12 bg-purple-400/40 rounded-full blur-lg" />

                    <div className="relative w-80 h-80 md:w-[480px] md:h-[480px] bg-white/10 backdrop-blur-sm p-3 shadow-2xl rounded-[40%_60%_70%_30%/40%_50%_60%_50%] border border-white/20">
                        <div className="w-full h-full overflow-hidden rounded-[38%_62%_68%_32%/38%_52%_58%_48%]">
                            <img
                                src="/Phuket.png"
                                alt="Phuket Thailand"
                                className="w-full h-full object-cover"
                            />
                        </div>
                    </div>
                </div>

                {/* ฝั่งเนื้อหา */}
                <div className="flex-1 text-white">
                    <div className="inline-block px-4 py-1.5 rounded-full bg-teal-500/20 text-teal-300 text-sm font-semibold mb-6 border border-teal-500/30">
                        แพ็คเกจแนะนำพิเศษ
                    </div>

                    <h2 className="text-6xl md:text-7xl font-extrabold mb-6 tracking-tight">
                        ภูเก็ต
                    </h2>

                    <div className="flex flex-wrap items-center gap-6 mb-8">
                        <div className="flex items-center gap-2 text-teal-100">
                            <MapPin className="w-5 h-5 text-teal-400" />
                            <span className="text-lg">ภูเก็ต, ประเทศไทย</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            {[...Array(5)].map((_, i) => (
                                <Star key={i} className="w-5 h-5 fill-teal-400 text-teal-400" />
                            ))}
                            <span className="ml-2 text-teal-100/80">4.9 (300 รีวิว)</span>
                        </div>
                    </div>

                    <p className="text-teal-50/70 text-xl leading-relaxed mb-10 max-w-2xl">
                        สัมผัสความมหัศจรรย์ของ "ไข่มุกแห่งอันดามัน" ล่องเรือยอร์ชสุดหรูชมพระอาทิตย์ตก
                        และพักผ่อนในรีสอร์ทระดับ 5 ดาวที่คัดสรรมาเพื่อคุณโดยเฉพาะ
                    </p>

                    <div className="flex items-center gap-5">
                        <button className="px-12 py-4 bg-teal-500 hover:bg-teal-400 text-white font-bold rounded-full transition-all shadow-lg shadow-teal-500/25 hover:-translate-y-1">
                            Book Now
                        </button>
                        <button className="p-4 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 transition-all group">
                            <Heart className="w-6 h-6 text-white group-hover:fill-white" />
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}