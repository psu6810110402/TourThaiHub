import React from "react";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative h-[400px] flex items-center justify-center">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/bluesea.jpg')" }}
        />
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative z-10 text-center text-white">
          <p className="tracking-widest text-sm uppercase mb-2">Read</p>
          <h1 className="text-5xl font-serif">about us</h1>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-20 bg-gradient-to-b from-blue-50 to-white text-center px-4">
        <h2 className="text-3xl font-bold text-[#0B1F3B] mb-8">
          เรื่องราวของ Tour Thai Hub
        </h2>

        <div className="max-w-3xl mx-auto text-gray-600 space-y-4 leading-relaxed">
          <p>TourHub : จากความฝันสู่การเดินทางที่ไม่มีสิ้นสุด</p>
          <p>
            TourHub ก่อตั้งขึ้นในปี 2011
            ด้วยความมุ่งมั่นที่จะเป็นสะพานเชื่อมผู้คนเข้ากับโลกแห่งการผจญภัย
          </p>
          <p>
            จากจุดเริ่มต้นเล็กๆ ด้วยความหลงใหลในการเดินทาง
            เราได้เติบโตขึ้นอย่างต่อเนื่อง
          </p>
          <p>
            เพื่อนำเสนอประสบการณ์ที่ไม่เหมือนใคร
            และสร้างความทรงจำอันล้ำค่าให้กับนักเดินทางทั่วโลก
          </p>
        </div>
      </section>
    </div>
  );
}
