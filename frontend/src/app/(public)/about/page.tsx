"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Target, Users, ShieldCheck, Heart, Map, Star, Headphones, Trophy } from 'lucide-react';
import Image from 'next/image';

export default function AboutPage() {
  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6 }
  };

  const stats = [
    { label: "Destinations", value: "500+", icon: <Map className="w-6 h-6" /> },
    { label: "Happy Travelers", value: "10k+", icon: <Users className="w-6 h-6" /> },
    { label: "Avg Rating", value: "4.9/5", icon: <Star className="w-6 h-6" /> },
    { label: "Support", value: "24/7", icon: <Headphones className="w-6 h-6" /> }
  ];

  const values = [
    { text: "คัดกรองทัวร์ที่มีคุณภาพและปลอดภัยที่สุด", icon: <ShieldCheck className="w-5 h-5 text-emerald-600" /> },
    { text: "ระบบจองที่ง่าย รวดเร็ว และยืนยันได้ทันที", icon: <Target className="w-5 h-5 text-emerald-600" /> },
    { text: "สนับสนุนเศรษฐกิจสร้างสรรค์ในระดับชุมชน", icon: <Trophy className="w-5 h-5 text-emerald-600" /> }
  ];

  return (
    <div className="bg-[#F8FAFC] min-h-screen pb-20">
      {/* 1. Hero Section */}
      <section className="relative h-[60vh] min-h-[500px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="/bgsearchtour.webp" 
            className="w-full h-full object-cover" 
            alt="About Us" 
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-[#F8FAFC]" />
        </div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 text-center px-4"
        >
          <div className="inline-block px-4 py-1.5 mb-6 rounded-full bg-emerald-500/20 backdrop-blur-md border border-emerald-500/30 text-emerald-300 text-sm font-bold tracking-widest uppercase">
            Discovery & Excellence
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 drop-shadow-2xl">
            About <span className="text-emerald-400">TourThaiHub</span>
          </h1>
          <p className="text-xl md:text-2xl text-white/90 max-w-3xl mx-auto font-medium leading-relaxed">
            เราคือผู้นำด้านแพลตฟอร์มการจองทัวร์ที่เชื่อมต่อคุณกับประสบการณ์การเดินทางที่ดีที่สุดในประเทศไทย
          </p>
        </motion.div>
      </section>

      {/* 2. Story Section */}
      <section className="relative -mt-20 z-20 container mx-auto px-4">
        <div className="bg-white rounded-[3rem] shadow-xl shadow-slate-200/50 p-8 md:p-16 border border-slate-100">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div {...fadeInUp}>
              <div className="mb-8">
                <h2 className="text-4xl font-black text-slate-900 mb-4 inline-flex items-center gap-3">
                  <div className="w-12 h-1.5 bg-emerald-500 rounded-full" />
                  Our Journey
                </h2>
                <p className="text-slate-500 text-lg font-bold uppercase tracking-widest mb-6">ความภาคภูมิใจของเรา</p>
              </div>
              
              <p className="text-slate-600 text-xl leading-relaxed mb-10 font-medium">
                TourThaiHub เริ่มต้นจากความตั้งใจที่อยากจะเห็นการท่องเที่ยวในประเทศไทยเข้าถึงได้ง่ายขึ้น 
                โดยใช้เทคโนโลยีที่ทันสมัยเพื่อสนับสนุนผู้ประกอบการท้องถิ่นและส่งมอบความสุขให้กับนักท่องเที่ยวทุกคน
              </p>

              <div className="grid gap-6">
                {values.map((v, i) => (
                  <motion.div 
                    key={i}
                    {...fadeInUp}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-center gap-5 p-5 rounded-2xl bg-slate-50 border border-slate-100 hover:border-emerald-200 hover:bg-emerald-50/30 transition-all duration-300"
                  >
                    <div className="bg-white p-3 rounded-xl shadow-sm text-emerald-600">
                      {v.icon}
                    </div>
                    <p className="text-slate-700 font-bold text-lg">{v.text}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative group"
            >
              <div className="absolute -inset-4 bg-emerald-500/10 rounded-[4rem] rotate-3 scale-105 group-hover:rotate-0 transition-transform duration-700" />
              <div className="relative rounded-[3.5rem] overflow-hidden shadow-2xl">
                <img 
                  src="/chiangmai.png" 
                  alt="Team Journey"
                  className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-1000"
                />
              </div>
              <div className="absolute -bottom-6 -right-6 bg-white p-6 rounded-3xl shadow-xl border border-slate-100 hidden md:block">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600">
                    <Heart className="fill-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-400 font-bold uppercase">Community</p>
                    <p className="text-lg font-black text-slate-900">Support Locals</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. Stats Section */}
      <section className="py-24 container mx-auto px-4">
        <motion.div 
          {...fadeInUp}
          className="text-center mb-16"
        >
          <h2 className="text-3xl font-black text-slate-900 mb-4">โดยตัวเลขที่บ่งบอกความมั่นใจ</h2>
          <p className="text-slate-500 font-medium">ความไว้วางใจจากนักท่องเที่ยวทั่วโลก</p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group p-8 rounded-[2.5rem] bg-white border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-emerald-500/10 hover:-translate-y-2 transition-all duration-500 text-center"
            >
              <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-emerald-500 group-hover:bg-emerald-50 mx-auto mb-6 transition-colors duration-500">
                {stat.icon}
              </div>
              <p className="text-4xl md:text-5xl font-black text-emerald-600 mb-2">{stat.value}</p>
              <p className="text-slate-500 uppercase tracking-widest text-xs font-black">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}