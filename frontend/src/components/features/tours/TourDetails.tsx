import WishlistButton from './WishlistButton';
import ReviewSection from './ReviewSection';

interface Tour {
  id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  image?: string;
}

interface TourDetailsProps {
  tour: Tour;
}

export function TourDetails({ tour }: TourDetailsProps) {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 font-sans">

      {/* 1. ส่วนรูปภาพ Gallery สไตล์ Airbnb */}
      <div className="relative rounded-2xl overflow-hidden shadow-md group bg-slate-100 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 h-[300px] md:h-[450px]">
          <div className="md:col-span-2 w-full h-full overflow-hidden">
            {tour.image ? (
              <img src={tour.image} alt={tour.title} className="w-full h-full object-cover transition-transform hover:scale-105 duration-700" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400">กำลังโหลดรูปภาพ...</div>
            )}
          </div>
          <div className="hidden md:flex flex-col gap-2 h-full w-full">
            <div className="flex-1 w-full overflow-hidden">
              <img src="/Phuket.png" alt="Gallery 1" className="w-full h-full object-cover transition-transform hover:scale-105 duration-700" />
            </div>
            <div className="flex-1 w-full overflow-hidden">
              <img src="/maya.jpg" alt="Gallery 2" className="w-full h-full object-cover transition-transform hover:scale-105 duration-700" />
            </div>
          </div>
        </div>
      </div>

      {/* 2. ส่วนหัวข้อและปุ่ม Wishlist */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <h1 className="text-4xl font-bold text-[#0078A8] mb-4 md:mb-0">
          {tour.title}
        </h1>
        {/* --- งาน FE2: ปุ่ม Wishlist --- */}
        <WishlistButton />
      </div>

      <p className="text-slate-700 leading-relaxed max-w-2xl mb-12">
        {tour.description}
      </p>

      {/* 3. โครงสร้างแบบ 2 คอลัมน์ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

        {/* ================= คอลัมน์ซ้าย (ข้อมูลทัวร์) ================= */}
        <div className="lg:col-span-2 space-y-12">

          <section>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">ภาพรวม</h2>
            <p className="text-slate-700 leading-relaxed">
              สัมผัสความงามของ{tour.title}ในทริป 1 วันเต็ม!
              เพลิดเพลินกับการดำน้ำตื้น พักผ่อนบนหาดทรายขาว และลิ้มลองอาหารทะเลสดใหม่
            </p>
          </section>

          {/* ✨ อัปเดต: ตารางการเดินทางแบบ Timeline */}
          <section>
            <h2 className="text-2xl font-bold text-slate-900 mb-6">ตารางการเดินทาง</h2>
            {/* เส้นแนวตั้ง (border-l-2) */}
            <div className="relative border-l-2 border-[#00A99D] border-opacity-30 ml-3 space-y-8">

              <div className="relative pl-8">
                {/* จุดวงกลม */}
                <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-[#00A99D] border-4 border-white shadow-sm"></div>
                <div className="flex flex-col sm:flex-row sm:gap-4">
                  <span className="font-bold text-[#00A99D] w-20 shrink-0">08:00 น.</span>
                  <span className="text-slate-700">รวมพลและออกเดินทางจากท่าเรือ</span>
                </div>
              </div>

              <div className="relative pl-8">
                <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-[#00A99D] border-4 border-white shadow-sm"></div>
                <div className="flex flex-col sm:flex-row sm:gap-4">
                  <span className="font-bold text-[#00A99D] w-20 shrink-0">09:00 น.</span>
                  <span className="text-slate-700">เดินทางถึงเกาะ ดำน้ำดูปะการัง</span>
                </div>
              </div>

              <div className="relative pl-8">
                <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-[#00A99D] border-4 border-white shadow-sm"></div>
                <div className="flex flex-col sm:flex-row sm:gap-4">
                  <span className="font-bold text-[#00A99D] w-20 shrink-0">12:00 น.</span>
                  <span className="text-slate-700">รับประทานอาหารกลางวัน (ไม่รวมในแพ็คเกจ)</span>
                </div>
              </div>

              <div className="relative pl-8">
                <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-[#00A99D] border-4 border-white shadow-sm"></div>
                <div className="flex flex-col sm:flex-row sm:gap-4">
                  <span className="font-bold text-[#00A99D] w-20 shrink-0">14:00 น.</span>
                  <span className="text-slate-700">อิสระพักผ่อน หรือทำกิจกรรมทางน้ำอื่นๆ</span>
                </div>
              </div>

              <div className="relative pl-8">
                {/* จุดสุดท้ายอาจจะใช้สีทึบ/ต่างออกไปเล็กน้อย */}
                <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-slate-800 border-4 border-white shadow-sm"></div>
                <div className="flex flex-col sm:flex-row sm:gap-4">
                  <span className="font-bold text-slate-800 w-20 shrink-0">16:00 น.</span>
                  <span className="text-slate-700">เดินทางกลับถึงฝั่งโดยสวัสดิภาพ</span>
                </div>
              </div>

            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">สิ่งที่รวมในแพ็คเกจ</h2>
            <ul className="list-disc list-inside space-y-2 text-slate-700 ml-2">
              <li>ค่าเรือไป-กลับ</li>
              <li>ประกันภัยการเดินทาง</li>
              <li>อุปกรณ์ดำน้ำตื้น (หน้ากาก, ท่อหายใจ)</li>
              <li>ไกด์ท้องถิ่นผู้เชี่ยวชาญ</li>
            </ul>
          </section>

        </div>

        {/* ================= คอลัมน์ขวา (Sidebar) ================= */}
        <div className="lg:col-span-1 space-y-8">

          <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-6 sticky top-8">
            <div className="space-y-4 text-sm text-slate-600 mb-6">
              <p>ระยะเวลา: 1 วัน ทริปวันเดียว</p>
              <p>จุดหมาย: {tour.location}</p>
              <p>มื้ออาหาร: ไม่รวมอาหารกลางวัน</p>

              {/* ✨ อัปเดต: ปุ่มเลือกรอบเดินทางแบบ Grid */}
              <div className="pt-4 border-t border-slate-100">
                <p className="font-semibold text-slate-800 mb-3">เลือกรอบเดินทาง</p>
                <div className="grid grid-cols-2 gap-2">

                  {/* ปุ่มที่ถูกเลือก (Active) */}
                  <button className="border-2 border-[#00A99D] bg-teal-50 text-[#00A99D] rounded-md py-2 px-2 text-center transition-colors">
                    <div className="font-bold text-sm">25 พ.ค. 67</div>
                    <div className="text-xs opacity-80 mt-0.5">ว่าง 15 ที่</div>
                  </button>

                  {/* ปุ่มที่ยังไม่ถูกเลือก */}
                  <button className="border border-slate-200 hover:border-[#00A99D] text-slate-600 hover:text-[#00A99D] rounded-md py-2 px-2 text-center transition-colors">
                    <div className="font-medium text-sm">01 มิ.ย. 67</div>
                    <div className="text-xs opacity-70 mt-0.5">ว่าง 20 ที่</div>
                  </button>

                  <button className="border border-slate-200 hover:border-[#00A99D] text-slate-600 hover:text-[#00A99D] rounded-md py-2 px-2 text-center transition-colors">
                    <div className="font-medium text-sm">08 มิ.ย. 67</div>
                    <div className="text-xs opacity-70 mt-0.5">ว่าง 32 ที่</div>
                  </button>

                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-5 mb-5 flex justify-between items-end">
              <div className="text-xs text-slate-500">รหัสการจอง: BK789012</div>
              <div className="text-right">
                <div className="text-2xl font-bold text-[#00A99D]">
                  {tour.price.toLocaleString()} บาท
                </div>
                <div className="text-xs text-slate-500">ต่อคน</div>
              </div>
            </div>

            <button className="w-full bg-[#00A99D] hover:bg-teal-600 text-white font-bold py-3 rounded mb-4 transition-colors shadow-sm">
              จองทัวร์นี้เลย
            </button>

            <div className="text-center text-sm">
              <p className="text-slate-500">สอบถามเพิ่มเติม</p>
              <p className="text-[#00A99D] font-semibold">061-XXX-XXXX</p>
            </div>
          </div>

        </div>
      </div>

      {/* 4. ส่วนรีวิว (นำมาต่อท้ายเพื่อให้งาน FE2 ยังอยู่) */}
      <div className="mt-16 pt-10 border-t border-gray-200">
        <h2 className="text-2xl font-bold text-slate-900 mb-6">รีวิวจากผู้เดินทาง</h2>
        <ReviewSection tourId={tour.id} />
      </div>

    </div>
  );
}