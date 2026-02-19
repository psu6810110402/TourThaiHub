import React from "react";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-gray-50 pt-28 pb-20 px-4">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-[#0B1F3B] mb-4">ติดต่อเรา</h1>
        <p className="text-gray-500">
          มีคำถามหรือข้อเสนอแนะใด ๆ โปรดส่งข้อความถึงเราได้เลย!
        </p>
      </div>

      {/* Main Card */}
      <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row min-h-[600px]">
        {/* Left Panel */}
        <div className="bg-[#10B981] w-full md:w-2/5 p-10 text-white relative flex flex-col">
          <h2 className="text-2xl font-bold mb-2">ข้อมูลการติดต่อลูกค้า</h2>
          <p className="text-emerald-100 mb-12">พูดอะไรก็ได้เพื่อเริ่มแชทสด!</p>

          <div className="space-y-8 flex-grow">
            <div className="flex items-center gap-4">
              <span className="text-2xl">📞</span>
              <span>+1012 3456 789</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-2xl">✉️</span>
              <span>tourthaihub@gmail.com</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-2xl">📍</span>
              <span>กรุงเทพมหานคร</span>
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="w-full md:w-3/5 p-10 lg:p-16">
          <form className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <input placeholder="ชื่อจริง" className="border-b py-2" />
              <input placeholder="นามสกุล" className="border-b py-2" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <input
                type="email"
                placeholder="อีเมล"
                className="border-b py-2"
              />
              <input
                type="tel"
                placeholder="เบอร์โทร"
                className="border-b py-2"
              />
            </div>

            <input placeholder="ข้อความ" className="border-b py-2 w-full" />

            <div className="flex justify-end">
              <button className="bg-[#10B981] text-white px-8 py-3 rounded-lg">
                ส่งข้อความถึงเรา
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
