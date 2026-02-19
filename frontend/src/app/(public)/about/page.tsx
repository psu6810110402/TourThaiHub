import React from 'react';

export default function AboutPage() {
  return (
    <div className="bg-white min-h-screen">
      {/* 1. Hero Section: แนะนำตัวตนด้วยภาพพื้นหลังสวยๆ */}
      <section className="relative h-[400px] flex items-center justify-center text-white">
        <div className="absolute inset-0 bg-blue-900 overflow-hidden">
          <img 
            src="https://images.unsplash.com/photo-1510076857177-7470076d4098?q=80&w=1600" 
            className="w-full h-full object-cover opacity-40" 
            alt="About Us" 
          />
        </div>
        <div className="relative z-10 text-center">
          <h1 className="text-5xl font-bold mb-4">About TourThaiHub</h1>
          <p className="text-xl max-w-2xl mx-auto px-4 font-light">
            เราคือผู้นำด้านแพลตฟอร์มการจองทัวร์ที่เชื่อมต่อคุณกับประสบการณ์การเดินทางที่ดีที่สุดในประเทศไทย
          </p>
        </div>
      </section>

      {/* 2. Story Section: เล่าเรื่องราวและพันธกิจ */}
      <section className="py-20 container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-6 border-l-4 border-blue-600 pl-4">
              Our Journey
            </h2>
            <p className="text-gray-600 text-lg leading-relaxed mb-6">
              TourThaiHub เริ่มต้นจากความตั้งใจที่อยากจะเห็นการท่องเที่ยวในประเทศไทยเข้าถึงได้ง่ายขึ้น 
              โดยใช้เทคโนโลยีที่ทันสมัยเพื่อสนับสนุนผู้ประกอบการท้องถิ่นและส่งมอบความสุขให้กับนักท่องเที่ยวทุกคน
            </p>
            <div className="space-y-4">
              <div className="flex items-start">
                <div className="bg-blue-100 p-2 rounded-lg mr-4">✅</div>
                <p className="text-gray-700">คัดกรองทัวร์ที่มีคุณภาพและปลอดภัยที่สุด</p>
              </div>
              <div className="flex items-start">
                <div className="bg-blue-100 p-2 rounded-lg mr-4">✅</div>
                <p className="text-gray-700">ระบบจองที่ง่าย รวดเร็ว และยืนยันได้ทันที</p>
              </div>
              <div className="flex items-start">
                <div className="bg-blue-100 p-2 rounded-lg mr-4">✅</div>
                <p className="text-gray-700">สนับสนุนเศรษฐกิจสร้างสรรค์ในระดับชุมชน</p>
              </div>
            </div>
          </div>
          <div className="rounded-3xl overflow-hidden shadow-2xl transition-transform hover:scale-105 duration-300">
            <img 
              src="https://images.unsplash.com/photo-1527631746610-bca00a040d60?q=80&w=800" 
              alt="Team Meeting" 
            />
          </div>
        </div>
      </section>

      {/* 3. Stats Section: แสดงความน่าเชื่อถือด้วยตัวเลข */}
      <section className="bg-gray-50 py-16">
        <div className="container mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <p className="text-4xl font-bold text-blue-600 mb-2">500+</p>
            <p className="text-gray-500 uppercase tracking-wider text-sm">Destinations</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-blue-600 mb-2">10k+</p>
            <p className="text-gray-500 uppercase tracking-wider text-sm">Happy Travelers</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-blue-600 mb-2">4.9/5</p>
            <p className="text-gray-500 uppercase tracking-wider text-sm">Avg Rating</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-blue-600 mb-2">24/7</p>
            <p className="text-gray-500 uppercase tracking-wider text-sm">Support</p>
          </div>
        </div>
      </section>
    </div>
  );
}

/*export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold mb-4">เกี่ยวกับเรา</h1>
      <p>TourThaiHub - แพลตฟอร์มจองทัวร์ท่องเที่ยวไทยที่ดีที่สุด</p>
    </div>
  );
}
*/