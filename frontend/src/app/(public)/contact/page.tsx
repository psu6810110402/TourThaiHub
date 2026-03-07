"use client";

import React, { useState } from "react";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    category: "",
    message: ""
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate sending data to admin
    console.log("Sending to admin:", formData);
    alert("ส่งข้อความถึงผู้ดูแลระบบเรียบร้อยแล้ว");
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      category: "",
      message: ""
    });
  };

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
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <input 
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="ชื่อจริง" 
                className="border-b py-2 outline-none focus:border-[#10B981] transition-colors" 
                required
              />
              <input 
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="นามสกุล" 
                className="border-b py-2 outline-none focus:border-[#10B981] transition-colors" 
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="อีเมล"
                className="border-b py-2 outline-none focus:border-[#10B981] transition-colors"
                required
              />
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="เบอร์โทร"
                className="border-b py-2 outline-none focus:border-[#10B981] transition-colors"
                required
              />
            </div>

            <div className="flex flex-col">
              <select 
                name="category"
                value={formData.category}
                onChange={handleChange}
                className={`border-b py-2 outline-none bg-transparent cursor-pointer focus:border-[#10B981] transition-colors ${!formData.category ? 'text-gray-400' : 'text-black'}`}
                required
              >
                <option value="" disabled className="text-gray-400">เลือกหมวดหมู่การติดต่อ</option>
                <option value="general" className="text-black">สอบถามข้อมูลทั่วไป</option>
                <option value="support" className="text-black">แจ้งปัญหาการใช้งาน</option>
                <option value="payment" className="text-black">ปัญหาการชำระเงิน</option>
                <option value="feedback" className="text-black">ข้อเสนอแนะ / ติชม</option>
                <option value="other" className="text-black">อื่นๆ</option>
              </select>
            </div>

            <textarea 
              name="message"
              value={formData.message}
              onChange={handleChange}
              placeholder="ข้อความที่ต้องการส่งถึงผู้ดูแลระบบ" 
              className="border-b py-2 w-full min-h-[120px] resize-y outline-none focus:border-[#10B981] transition-colors" 
              required
            />

            <div className="flex justify-end pt-4">
              <button 
                type="submit"
                className="bg-[#10B981] hover:bg-emerald-600 transition-colors text-white px-8 py-3 rounded-lg font-medium"
              >
                ส่งข้อความถึงเรา
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
