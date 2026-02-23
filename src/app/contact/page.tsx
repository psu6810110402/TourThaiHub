import React from 'react';

export default function ContactPage() {
    return (
        <div className="min-h-screen bg-gray-50 pt-28 pb-20 px-4">
            {/* Header */}
            <div className="text-center mb-12">
                <h1 className="text-4xl font-bold text-[#0B1F3B] mb-4">ติดต่อเรา</h1>
                <p className="text-gray-500">มีคำถามหรือข้อเสนอแนะใด ๆ โปรดส่งข้อความถึงเราได้เลย!</p>
            </div>

            {/* Main Card */}
            <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row min-h-[600px]">

                {/* Left Panel - Contact Info */}
                <div className="bg-[#10B981] w-full md:w-2/5 p-10 text-white relative overflow-hidden flex flex-col">
                    <h2 className="text-2xl font-bold mb-2 z-10">ข้อมูลการติดต่อลูกค้า</h2>
                    <p className="text-emerald-100 mb-12 z-10">พูดอะไรก็ได้เพื่อเริ่มแชทสด!</p>

                    <div className="space-y-8 z-10 flex-grow">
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

                    {/* Social Icons (ปรับให้เหลือแค่ Google และ Facebook) */}
                    <div className="flex gap-4 z-10 mt-8">
                        {/* Google Logo */}
                        <div className="w-10 h-10 bg-white text-[#10B981] rounded-full flex items-center justify-center font-bold text-xl cursor-pointer hover:bg-gray-100 transition-colors">
                            G
                        </div>
                        {/* Facebook Logo */}
                        <div className="w-10 h-10 bg-white text-[#10B981] rounded-full flex items-center justify-center font-bold text-xl cursor-pointer hover:bg-gray-100 transition-colors">
                            f
                        </div>
                    </div>

                    {/* Decorative Circles (ตกแต่งลวดลายมุมขวาล่าง) */}
                    <div className="absolute -bottom-16 -right-16 w-48 h-48 bg-yellow-400 rounded-full opacity-90"></div>
                    <div className="absolute bottom-12 right-12 w-24 h-24 bg-blue-400 rounded-full opacity-90"></div>
                </div>

                {/* Right Panel - Form */}
                <div className="w-full md:w-3/5 p-10 lg:p-16">
                    <form className="space-y-8">
                        {/* Name Row */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="flex flex-col border-b border-gray-300">
                                <label className="text-sm text-gray-500 mb-1">ชื่อจริง</label>
                                <input type="text" className="focus:outline-none py-2 w-full text-gray-800 bg-transparent" />
                            </div>
                            <div className="flex flex-col border-b border-gray-300">
                                <label className="text-sm text-gray-500 mb-1">นามสกุล</label>
                                <input type="text" className="focus:outline-none py-2 w-full text-gray-800 bg-transparent" />
                            </div>
                        </div>

                        {/* Contact Row */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="flex flex-col border-b border-gray-300">
                                <label className="text-sm text-gray-500 mb-1">อีเมล</label>
                                <input type="email" className="focus:outline-none py-2 w-full text-gray-800 bg-transparent" />
                            </div>
                            <div className="flex flex-col border-b border-gray-300">
                                <label className="text-sm text-gray-500 mb-1">หมายเลขโทรศัพท์</label>
                                <input type="tel" className="focus:outline-none py-2 w-full text-gray-800 bg-transparent" />
                            </div>
                        </div>

                        {/* Subject Selection */}
                        <div>
                            <label className="block text-sm font-bold text-gray-800 mb-4">เลือกหัวข้อ</label>
                            <div className="flex flex-wrap gap-6">
                                <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-600">
                                    <input type="radio" name="subject" defaultChecked className="accent-black w-4 h-4" /> สอบถามข้อมูลทั่วไป
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-600">
                                    <input type="radio" name="subject" className="accent-black w-4 h-4" /> สอบถามเรื่องทัวร์
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-600">
                                    <input type="radio" name="subject" className="accent-black w-4 h-4" /> สอบถามเรื่องราคา
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-600">
                                    <input type="radio" name="subject" className="accent-black w-4 h-4" /> สอบถามเรื่องอื่นๆ
                                </label>
                            </div>
                        </div>

                        {/* Message Area */}
                        <div className="flex flex-col border-b border-gray-300 pt-4">
                            <label className="text-sm text-gray-500 mb-1">ข้อความ</label>
                            <input type="text" placeholder="ส่งข้อความของคุณ" className="focus:outline-none py-2 w-full text-gray-800 bg-transparent" />
                        </div>

                        {/* Submit Button */}
                        <div className="flex justify-end pt-4">
                            <button type="submit" className="bg-[#10B981] hover:bg-emerald-600 text-white px-8 py-3 rounded-lg font-medium transition-colors shadow-lg shadow-emerald-200">
                                ส่งข้อความถึงเรา
                            </button>
                        </div>
                    </form>
                </div>

            </div>
        </div>
    );
}