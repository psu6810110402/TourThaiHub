"use client";
import React from 'react';
import Link from 'next/link'; // 1. เปลี่ยนจาก react-router-dom เป็น next/link

const Login: React.FC = () => {
    return (
        <div className="flex h-screen w-full bg-white overflow-hidden">

            {/* 1. Left Side - Image Section */}
            <div className="hidden md:flex w-1/2 relative">
                <img
                    src="/login-bg.png" // 2. เรียกใช้รูปจาก public โดยตรง (ไม่ต้อง import)
                    alt="Login Background"
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/10"></div> {/* Overlay */}

                {/* Menu Button (Mockup) */}
                <div className="absolute top-8 left-8 text-white flex items-center gap-2 z-10">
                    {/* 3. เปลี่ยน to="/" เป็น href="/" */}
                    <Link href="/" className="flex items-center gap-2 text-white hover:text-gray-200">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                        </svg>
                        Back to Home
                    </Link>
                </div>
            </div>

            {/* 2. Right Side - Form Section (พื้นที่ว่างตามต้นฉบับ) */}
            <div className="w-full md:w-1/2 flex items-center justify-center">
                {/* ตรงนี้ในภาพต้นฉบับยังไม่มีโค้ด ผมปล่อยว่างไว้ให้เหมือนเดิมครับ */}
                <div className="text-gray-400">
                    (Form Section from Original)
                </div>
            </div>

        </div>
    );
};

export default Login;