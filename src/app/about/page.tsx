import React from 'react';
import Image from 'next/image';

export default function AboutPage() {
    return (
        <div className="min-h-screen bg-white">
            {/* 1. Hero Section */}
            <section className="relative h-[400px] flex items-center justify-center">
                {/* เปลี่ยนลิงก์รูปภาพเป็นรูปเรือคายัคของคุณ */}
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: "url('/bluesea.jpg')" }}
                ></div>
                <div className="absolute inset-0 bg-black/30"></div>
                <div className="relative z-10 text-center text-white">
                    <p className="tracking-widest text-sm uppercase mb-2">Read</p>
                    <h1 className="text-5xl font-serif text-shadow-md">about us</h1>
                </div>
            </section>

            {/* 2. Story Section */}
            <section className="py-20 bg-gradient-to-b from-blue-50 to-white text-center px-4">
                <h2 className="text-3xl font-bold text-[#0B1F3B] mb-8">เรื่องราวของ Tour Thai Hub</h2>
                <div className="max-w-3xl mx-auto text-gray-600 space-y-4 leading-relaxed">
                    <p>TourHub : จากความฝันสู่การเดินทางที่ไม่มีสิ้นสุด</p>
                    <p>TourHub ก่อตั้งขึ้นในปี 2011 ด้วยความมุ่งมั่นที่จะเป็นสะพานเชื่อมผู้คนเข้ากับโลกแห่งการผจญภัย</p>
                    <p>จากจุดเริ่มต้นเล็กๆ ด้วยความหลงใหลในการเดินทาง เราได้เติบโตขึ้นอย่างต่อเนื่อง</p>
                    <p>เพื่อนำเสนอประสบการณ์ที่ไม่เหมือนใคร และสร้างความทรงจำอันล้ำค่าให้กับนักเดินทางทั่วโลก</p>
                </div>
            </section>

            {/* 3. Mission Section */}
            <section className="py-16 max-w-6xl mx-auto px-8 grid md:grid-cols-2 gap-12 items-center">
                <div className="relative h-80">
                    {/* สามารถใส่รูปภาพซ้อนกัน 2 รูปแบบใน Design ได้ */}
                    <div className="absolute top-0 left-0 w-3/4 h-64 bg-gray-200 rounded-xl overflow-hidden shadow-lg border-4 border-white">
                        <img src="https://images.unsplash.com/photo-1552465011-b4e21bf6e79a" alt="Island" className="w-full h-full object-cover" />
                    </div>
                    <div className="absolute bottom-0 right-0 w-2/3 h-48 bg-gray-300 rounded-xl overflow-hidden shadow-xl border-4 border-white">
                        <img src="https://images.unsplash.com/photo-1558431382-27e303142255" alt="Temple" className="w-full h-full object-cover" />
                    </div>
                </div>
                <div>
                    <p className="text-orange-500 font-bold text-sm tracking-wider mb-2">TREND</p>
                    <h2 className="text-3xl font-bold text-[#0B1F3B] mb-2">ปณิธานและจุดมุ่งหมาย</h2>
                    <p className="text-xl text-gray-500 font-serif italic mb-6">Our Belief & Mission</p>
                    <div className="space-y-4 text-gray-600">
                        <p>เราเชื่อว่าการเดินทางไม่ใช่แค่การเยี่ยมชมสถานที่ใหม่ๆ แต่เป็นการเปิดรับวัฒนธรรมใหม่ๆ</p>
                        <p>เรียนรู้เรื่องราวที่แตกต่าง และค้นพบตัวเองในมุมมองที่ไม่เคยเห็นมาก่อน</p>
                        <p>ภารกิจของเราคือการทำให้การเดินทางเข้าถึงได้ง่าย ปลอดภัย และเต็มไปด้วยความประทับใจ ผ่านการคัดสรรทัวร์คุณภาพสูง</p>
                    </div>
                </div>
            </section>
            {/* --- ส่วนที่ 4: สถิติ (เกินกว่าคำว่าเที่ยว...) --- */}
            <section className="py-20 max-w-6xl mx-auto px-8 grid md:grid-cols-2 gap-12 items-center">
                {/* รูปภาพ Polaroid (ใส่รูป Placeholder ไว้ก่อน) */}
                <div className="relative h-[400px] flex justify-center items-center">
                    <div className="absolute transform -rotate-6 w-64 h-80 bg-white p-4 shadow-xl border border-gray-100 z-10">
                        <img src="https://images.unsplash.com/photo-1527631746610-bca00a040d60" alt="Travel" className="w-full h-full object-cover" />
                    </div>
                    <div className="absolute transform rotate-6 w-64 h-80 bg-white p-4 shadow-xl border border-gray-100 z-0 opacity-80 translate-x-8 -translate-y-4">
                        <img src="https://images.unsplash.com/photo-1530521954074-e64f6810b32d" alt="Travel" className="w-full h-full object-cover grayscale" />
                    </div>
                </div>

                <div>
                    <h2 className="text-3xl font-bold text-[#0B1F3B] mb-2">เกินกว่าคำว่าเที่ยว สู่ที่สุดของประสบการณ์ชีวิต</h2>
                    <p className="text-xl text-[#0B1F3B] font-serif italic mb-6">More Than a Trip — A Lifetime Experience</p>
                    <p className="text-gray-600 mb-10 leading-relaxed">
                        ตลอดระยะเวลาที่ผ่านมา TourHub ได้รับความไว้วางใจจากนักเดินทางนับหมื่นคน
                        และเรายังคงมุ่งมั่นที่จะพัฒนาและสร้างสรรค์สิ่งใหม่ๆ เพื่อให้ทุกการเดินทางกับเรา เป็นมากกว่าแค่ทริป
                        แต่เป็นประสบการณ์ที่คุณจะจดจำไปตลอดชีวิต
                    </p>

                    {/* วงกลมสถิติ */}
                    <div className="flex flex-wrap gap-8 text-center">
                        <div className="flex flex-col items-center">
                            <div className="w-24 h-24 bg-[#0A58CA] rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-blue-200 mb-3">15+</div>
                            <span className="text-sm font-semibold text-gray-700">ประสบการณ์</span>
                        </div>
                        <div className="flex flex-col items-center">
                            <div className="w-24 h-24 bg-[#0A58CA] rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-blue-200 mb-3">50K+</div>
                            <span className="text-sm font-semibold text-gray-700">ลูกค้าพึงพอใจ</span>
                        </div>
                        <div className="flex flex-col items-center">
                            <div className="w-24 h-24 bg-[#0A58CA] rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-blue-200 mb-3">200+</div>
                            <span className="text-sm font-semibold text-gray-700">เส้นทางท่องเที่ยว</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* --- ส่วนที่ 5: ทำไมต้องเลือก TourHub --- */}
            <section className="relative py-20 mt-10">
                {/* Background Image */}
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?q=80&w=1974')] bg-cover bg-center bg-fixed"></div>
                <div className="absolute inset-0 bg-blue-900/40"></div> {/* Overlay ทำให้ข้อความอ่านง่าย */}

                <div className="relative z-10 max-w-4xl mx-auto px-6">
                    <div className="text-center mb-12 text-white">
                        <p className="text-orange-400 font-bold text-sm tracking-wider mb-2">EXPLORE MORE</p>
                        <h2 className="text-4xl font-bold">ทำไมต้องเลือก TourHub</h2>
                    </div>

                    {/* Cards */}
                    <div className="space-y-4">
                        {/* Card 1 */}
                        <div className="bg-white/80 backdrop-blur-md rounded-xl p-6 flex items-start gap-6 shadow-lg border-l-4 border-[#0A58CA] hover:scale-[1.02] transition-transform">
                            <div className="text-4xl">✅</div>
                            <div>
                                <h3 className="text-xl font-bold text-[#0B1F3B] mb-2">ความปลอดภัยอันดับหนึ่ง</h3>
                                <p className="text-gray-700 text-sm">สำรวจทริปวันเดียวและแพ็คเกจทัวร์จากทั่วทุกมุมโลก เรามีตัวเลือกที่หลากหลายเพื่อให้เหมาะกับทุกความต้องการในการเดินทางของคุณ</p>
                            </div>
                        </div>

                        {/* Card 2 */}
                        <div className="bg-white/80 backdrop-blur-md rounded-xl p-6 flex items-start gap-6 shadow-lg border-l-4 border-[#0A58CA] hover:scale-[1.02] transition-transform">
                            <div className="text-4xl">👨‍✈️</div>
                            <div>
                                <h3 className="text-xl font-bold text-[#0B1F3B] mb-2">ไกด์มืออาชีพ และเป็นกันเอง</h3>
                                <p className="text-gray-700 text-sm">เราคัดสรรผู้ให้บริการทัวร์ที่มีคุณภาพ และมีระบบการจองที่ปลอดภัย เพื่อความอุ่นใจของคุณในทุกการเดินทาง</p>
                            </div>
                        </div>

                        {/* Card 3 */}
                        <div className="bg-white/80 backdrop-blur-md rounded-xl p-6 flex items-start gap-6 shadow-lg border-l-4 border-[#0A58CA] hover:scale-[1.02] transition-transform">
                            <div className="text-4xl">🎧</div>
                            <div>
                                <h3 className="text-xl font-bold text-[#0B1F3B] mb-2">บริการช่วยเหลือ 24/7</h3>
                                <p className="text-gray-700 text-sm">ทีมงานของเราพร้อมให้ความช่วยเหลือและตอบคำถามของคุณตลอดการเดินทาง เพื่อให้คุณได้รับประสบการณ์ที่ดีที่สุด</p>
                            </div>
                        </div>

                        {/* Card 4 */}
                        <div className="bg-white/80 backdrop-blur-md rounded-xl p-6 flex items-start gap-6 shadow-lg border-l-4 border-[#0A58CA] hover:scale-[1.02] transition-transform">
                            <div className="text-4xl">💳</div>
                            <div>
                                <h3 className="text-xl font-bold text-[#0B1F3B] mb-2">จองง่าย จ่ายสะดวก</h3>
                                <p className="text-gray-700 text-sm">แพลตฟอร์มของเราออกแบบมาให้ใช้งานง่าย คุณสามารถจองและชำระเงินได้อย่างรวดเร็ว</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            {/* สามารถเพิ่ม Section อื่นๆ ต่อด้านล่างได้ตามต้องการ */}
        </div>
    );
}