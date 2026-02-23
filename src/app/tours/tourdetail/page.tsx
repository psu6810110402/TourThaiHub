"use client";

import React from 'react';

export default function TourDetailPage() {
    return (
        <div className="bg-white font-sans text-gray-800 flex flex-col">

            {/* ================= MAIN CONTENT ================= */}
            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-8 py-10">

                {/* รูปภาพ Cover หลัก */}
                <div className="w-full h-[300px] md:h-[450px] overflow-hidden mb-8">
                    <img
                        src="https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&q=80&w=1200"
                        alt="เกาะล้าน"
                        className="w-full h-full object-cover rounded-md"
                    />
                </div>

                {/* แบ่ง 2 คอลัมน์ (ซ้าย: รายละเอียด 65%, ขวา: กล่องจอง 35%) */}
                <div className="flex flex-col lg:flex-row gap-12">

                    {/* ---------------- ฝั่งซ้าย: ข้อมูลทัวร์ ---------------- */}
                    <div className="lg:w-[65%]">

                        {/* หัวข้อทัวร์ และ ปุ่มโปรด */}
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 gap-4">
                            <h1 className="text-4xl font-bold text-[#0284c7]">เกาะล้าน</h1>
                            <button className="bg-[#d946ef] hover:bg-[#c026d3] text-white px-6 py-2.5 rounded-md font-semibold text-sm transition-colors shadow-sm">
                                เพิ่มในรายการโปรด
                            </button>
                        </div>

                        <p className="text-gray-800 font-medium leading-relaxed mb-10">
                            สัมผัสความงามของเกาะล้านในทริป 1 วันเต็ม!<br />
                            เพลิดเพลินกับการดำน้ำตื้น พักผ่อนบนหาดทรายขาว<br />
                            และลิ้มลองอาหารทะเลสดใหม่
                        </p>

                        {/* ภาพรวม */}
                        <section className="mb-10">
                            <h2 className="text-xl font-bold text-gray-800 mb-4">ภาพรวม</h2>
                            <p className="text-gray-600 text-sm leading-relaxed">
                                สัมผัสความงามของเกาะล้านในทริป 1 วันเต็ม! <br />
                                เพลิดเพลินกับการดำน้ำตื้น พักผ่อนบนหาดทรายขาว <br />
                                และลิ้มลองอาหารทะเลสดใหม่
                            </p>
                        </section>

                        {/* ตารางการเดินทาง */}
                        <section className="mb-10">
                            <h2 className="text-xl font-bold text-gray-800 mb-6">ตารางการเดินทาง</h2>
                            <ul className="space-y-4 text-sm text-gray-700">
                                <li><span className="font-semibold mr-2">08:00 น.:</span> รวมพลและออกเดินทางจากท่าเรือแหลมบาลีฮาย พัทยา</li>
                                <li><span className="font-semibold mr-2">09:00 น.:</span> เดินทางถึงเกาะล้าน พักผ่อนบนหาดตาแหวน หรือเล่นน้ำ</li>
                                <li><span className="font-semibold mr-2">11:00 น.:</span> ดำน้ำตื้นชมปะการังที่หาดนวล หรือจุดดำน้ำใกล้เคียง</li>
                                <li><span className="font-semibold mr-2">13:00 น.:</span> รับประทานอาหารกลางวัน ณ ร้านอาหารริมหาด (ไม่รวมในแพ็คเกจ)</li>
                                <li><span className="font-semibold mr-2">14:30 น.:</span> อิสระพักผ่อน หรือทำกิจกรรมทางน้ำอื่นๆ</li>
                                <li><span className="font-semibold mr-2">16:00 น.:</span> เตรียมตัวเดินทางกลับท่าเรือแหลมบาลีฮาย</li>
                                <li><span className="font-semibold mr-2">17:00 น.:</span> เดินทางถึงพัทยาโดยสวัสดิภาพ</li>
                            </ul>
                        </section>

                        {/* สิ่งที่รวมในแพ็คเกจ */}
                        <section className="mb-12">
                            <h2 className="text-xl font-bold text-gray-800 mb-4">สิ่งที่รวมในแพ็คเกจ</h2>
                            <ul className="space-y-3 text-sm text-gray-700 pl-4">
                                <li>ค่าเรือไป-กลับ ท่าเรือแหลมบาลีฮาย - เกาะล้าน</li>
                                <li>ประกันภัยการเดินทาง</li>
                                <li>อุปกรณ์ดำน้ำตื้น (หน้ากาก, ท่อหายใจ)</li>
                                <li>ไกด์ท้องถิ่นผู้เชี่ยวชาญ</li>
                            </ul>
                        </section>

                    </div>

                    {/* ---------------- ฝั่งขวา: กล่องการจอง และ แกลเลอรี่ ---------------- */}
                    <div className="lg:w-[35%] flex flex-col gap-10">

                        {/* กล่องการจอง (Sticky ยึดติดหน้าจอเวลาเลื่อนลง) */}
                        <div className="bg-white p-6 rounded-md shadow-[0_0_15px_rgba(0,0,0,0.08)] border border-gray-100 sticky top-28">

                            <div className="space-y-3 mb-6 text-xs text-gray-500">
                                <p>ระยะเวลา: 1 วัน ทริปวันเดียว</p>
                                <p>จุดหมาย: เกาะล้าน, ชลบุรี</p>
                                <p>มื้ออาหาร: ไม่รวมอาหารกลางวัน</p>

                                <div className="mt-4 pt-4 border-t border-gray-100">
                                    <p className="font-semibold text-gray-700 mb-2">รอบเดินทางที่มี</p>
                                    <ul className="space-y-1 pl-2">
                                        <li>25 พ.ค. 2567 (ว่าง)</li>
                                        <li>01 มิ.ย. 2567 (ว่าง)</li>
                                        <li>08 มิ.ย. 2567 (ว่าง)</li>
                                    </ul>
                                    <p className="mt-3 text-gray-400">เหลือที่นั่งว่างทั้งหมด: 67 ที่นั่ง</p>
                                </div>
                            </div>

                            <div className="border-t border-gray-100 pt-4 pb-4 flex justify-between items-end">
                                <p className="text-[10px] text-gray-400">รหัสทัวร์: BK789012</p>
                                <div className="text-right leading-none">
                                    <p className="text-2xl font-bold text-[#12b886]">3500 บาท</p>
                                    <p className="text-[10px] text-gray-400 mt-1">ต่อคน</p>
                                </div>
                            </div>

                            <button className="w-full bg-[#12b886] hover:bg-[#0ca678] text-white py-2.5 rounded font-bold text-sm transition-colors shadow-sm mb-3">
                                จองทัวร์นี้เลย
                            </button>

                            <div className="text-center text-[11px] text-gray-500">
                                <p>สอบถามเพิ่มเติม</p>
                                <a href="tel:061XXXXXXX" className="text-[#0284c7] font-semibold hover:underline">061-XXX-XXXX</a>
                            </div>
                        </div>

                        {/* แกลเลอรีรูปภาพ (ย้ายมาฝั่งขวาตาม Layout ในรูป) */}
                        <section>
                            <h2 className="text-xl font-bold text-gray-800 mb-4">แกลเลอรีรูปภาพ</h2>
                            <div className="grid grid-cols-2 gap-3">
                                {/* จำลองกล่องเทาๆ 8 กล่อง */}
                                {[...Array(8)].map((_, i) => (
                                    <div key={i} className="aspect-square bg-[#d1d5db] rounded-sm"></div>
                                ))}
                            </div>
                        </section>

                    </div>
                </div>
            </main>
        </div>
    );
}