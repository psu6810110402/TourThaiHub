import React from "react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

/* ─── Static Data ─── */
const CATEGORIES = [
  {
    id: "beach",
    name: "ทะเล & หมู่เกาะ",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
    slug: "beach",
  },
  {
    id: "mountain",
    name: "ดอย & ภูเขา",
    image:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
    slug: "mountain",
  },
  {
    id: "culture",
    name: "วัด & วัฒนธรรม",
    image:
      "https://images.unsplash.com/photo-1563492065599-3520f775eeed?auto=format&fit=crop&w=800&q=80",
    slug: "culture",
  },
  {
    id: "city",
    name: "ในเมือง",
    image:
      "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=800&q=80",
    slug: "city",
  },
];

const FEATURED_TOURS = [
  {
    id: 1,
    name: "ทริปเกาะพีพี — อ่าวมาหยา เต็มวัน",
    location: "กระบี่",
    duration: "1 วัน",
    price: "฿1,200",
    img: "/pp.png",
  },
  {
    id: 2,
    name: "ทริปกระบี่ — ทะเลแหวก เรือหางยาว",
    location: "กระบี่",
    duration: "8 ชั่วโมง",
    price: "฿980",
    img: "/็Krabi.png",
  },
  {
    id: 3,
    name: "ทริปเชียงใหม่ — ดอยสุเทพ & ม่อนแจ่ม",
    location: "เชียงใหม่",
    duration: "6 ชั่วโมง",
    price: "฿750",
    img: "/chiangmai.png",
  },
  {
    id: 4,
    name: "ทริปกรุงเทพ — วัดอรุณ & ล่องเรือ",
    location: "กรุงเทพ",
    duration: "4 ชั่วโมง",
    price: "฿500",
    img: "/bangkok.png",
  },
];

const WHY_CHOOSE_US = [
  {
    title: "จองง่าย จ่ายสะดวก",
    description: "ระบบจองที่รวดเร็ว รองรับทุกช่องทางชำระเงิน",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        className="w-8 h-8"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12.75 11.25 15 15 9.75M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9Z"
        />
      </svg>
    ),
  },
  {
    title: "ราคาคุ้มค่า",
    description: "คัดสรรทัวร์คุณภาพในราคาที่ดีที่สุดสำหรับคุณ",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        className="w-8 h-8"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z"
        />
      </svg>
    ),
  },
  {
    title: "เชื่อถือได้ 100%",
    description: "ผู้ประกอบการที่ผ่านการตรวจสอบและยืนยันตัวตน",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        className="w-8 h-8"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"
        />
      </svg>
    ),
  },
  {
    title: "ดูแลตลอดทริป",
    description: "ทีมงาน Support พร้อมช่วยเหลือคุณทุกขั้นตอน",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        className="w-8 h-8"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
        />
      </svg>
    ),
  },
];

export default function HomePage() {
  async function searchAction(formData: FormData) {
    "use server";
    const query = formData.get("q") as string;
    if (query) {
      redirect(`/tours?search=${encodeURIComponent(query)}`);
    } else {
      redirect("/tours");
    }
  }

  return (
    <div className="flex flex-col w-full min-h-screen overflow-x-hidden bg-white">
      {/* ════════════════════════════════════════════
          Section 1 — HERO
          ════════════════════════════════════════════ */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/Background.png"
            alt="Hero Background"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-white/5" />
        </div>

        {/* Content */}
        <div className="relative z-10 w-full max-w-5xl px-4 flex flex-col items-center text-center space-y-8">
          <div className="animate-fade-in-up space-y-4">
            <span className="inline-block px-4 py-1.5 rounded-full border border-white/20 bg-white/10 backdrop-blur-md text-emerald-200 text-xs font-semibold tracking-wider uppercase">
              🌿 Discover Amazing Thailand
            </span>
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-[1.1] drop-shadow-lg">
              เปิดโลกกว้าง
              <br />
              <span className="text-gradient-emerald">
                สัมผัสไทยในมุมมองใหม่
              </span>
            </h1>
            <p className="text-gray-200 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed drop-shadow-md">
              ค้นหาทัวร์และกิจกรรมท่องเที่ยวทั่วไทย จองง่าย ปลอดภัย
              พร้อมประสบการณ์ที่คุณจะประทับใจไม่รู้ลืม
            </p>
          </div>

          {/* Search Bar */}
          <div className="animate-fade-in-up-delay-1 w-full max-w-3xl relative z-20">
            <form
              action={searchAction}
              className="glass p-2 rounded-2xl flex flex-col sm:flex-row items-stretch gap-2 shadow-2xl"
            >
              <div className="flex-1 flex items-center px-4 h-14 bg-white/80 rounded-xl focus-within:bg-white transition-colors duration-200">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="w-5 h-5 text-emerald-600 mr-3"
                >
                  <path
                    fillRule="evenodd"
                    d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
                    clipRule="evenodd"
                  />
                </svg>
                <input
                  type="text"
                  name="q"
                  placeholder="ค้นหา... (เช่น ภูเก็ต, ดอยอินทนนท์)"
                  className="flex-1 bg-transparent border-none outline-none text-gray-900 placeholder:text-gray-400 font-medium"
                />
              </div>
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-14 px-8 rounded-xl transition-all duration-200 shadow-md flex items-center justify-center gap-2"
              >
                <span>ค้นหา</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                  className="w-5 h-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3"
                  />
                </svg>
              </button>
            </form>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/50 animate-bounce">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-8 h-8"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19.5 8.25l-7.5 7.5-7.5-7.5"
            />
          </svg>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          Section 2 — CATEGORIES
          ════════════════════════════════════════════ */}
      <section className="py-20 px-4 max-w-7xl mx-auto w-full">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900">
            เลือกเที่ยวตามสไตล์คุณ
          </h2>
          <p className="text-gray-500 mt-2">
            หลากหลายรูปแบบการท่องเที่ยวที่รอให้คุณมาสัมผัส
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {CATEGORIES.map((cat) => (
            <Link
              href={`/tours?category=${cat.slug}`}
              key={cat.id}
              className="group relative h-48 md:h-64 rounded-2xl overflow-hidden cursor-pointer shadow-md hover:shadow-xl transition-all duration-300"
            >
              <Image
                src={cat.image}
                alt={cat.name}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />
              <div className="absolute bottom-0 left-0 p-4 md:p-6 w-full">
                <span className="text-white font-bold text-lg md:text-xl block group-hover:-translate-y-1 transition-transform duration-300">
                  {cat.name}
                </span>
                <span className="text-emerald-300 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-y-2 group-hover:translate-y-0 block">
                  ดูทั้งหมด &rarr;
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════════════════
          Section 3 — FEATURED TOURS
          ════════════════════════════════════════════ */}
      <section className="py-20 bg-gray-50 px-4">
        <div className="max-w-7xl mx-auto w-full">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">ทริปแนะนำ</h2>
              <p className="text-gray-500 mt-2">
                คัดสรรทัวร์ยอดนิยมที่คุณไม่ควรพลาด
              </p>
            </div>
            <Link
              href="/tours"
              className="text-emerald-600 font-bold hover:text-emerald-700 flex items-center gap-1 transition-colors"
            >
              ดูทั้งหมด
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-4 h-4"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8.25 4.5l7.5 7.5-7.5 7.5"
                />
              </svg>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {FEATURED_TOURS.map((tour) => (
              <div
                key={tour.id}
                className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100 group"
              >
                <div className="relative h-56 overflow-hidden">
                  <Image
                    src={tour.img}
                    alt={tour.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-lg text-xs font-bold text-emerald-700 shadow-sm">
                    {tour.location}
                  </div>
                </div>

                <div className="p-5 flex flex-col h-[calc(100%-14rem)]">
                  <h3 className="font-bold text-gray-900 text-lg line-clamp-2 mb-2 group-hover:text-emerald-700 transition-colors">
                    {tour.name}
                  </h3>

                  <div className="mt-auto pt-4 flex items-center justify-between border-t border-gray-50">
                    <div className="flex items-center text-gray-500 text-sm">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                        className="w-4 h-4 mr-1.5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                        />
                      </svg>
                      {tour.duration}
                    </div>
                    <div className="text-xl font-bold text-emerald-600">
                      {tour.price}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          Section 4 — WHY CHOOSE US
          ════════════════════════════════════════════ */}
      <section className="py-24 px-4 bg-white">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-16">
            ทำไมต้องเลือก <span className="text-emerald-600">TourThaiHub</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {WHY_CHOOSE_US.map((item, index) => (
              <div
                key={index}
                className="flex flex-col items-center text-center space-y-4"
              >
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2">
                  {item.icon}
                </div>
                <h3 className="text-lg font-bold text-gray-900">
                  {item.title}
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          Section 5 — CTA
          ════════════════════════════════════════════ */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto bg-gray-900 rounded-[2rem] p-8 md:p-16 text-center relative overflow-hidden">
          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-900/40 rounded-full blur-3xl -translate-x-1/2 translate-y-1/2" />

          <div className="relative z-10 space-y-6">
            <h2 className="text-3xl md:text-5xl font-bold text-white">
              พร้อมออกเดินทางแล้วหรือยัง?
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              อย่ารอช้าที่จะเปิดประสบการณ์ใหม่ๆ
              ค้นหาทริปที่คุณถูกใจและจองได้เลยวันนี้
            </p>
            <div className="pt-4">
              <Link
                href="/tours"
                className="inline-flex h-14 items-center justify-center px-10 rounded-xl bg-emerald-600 text-white font-bold text-lg hover:bg-emerald-500 transition-colors shadow-lg shadow-emerald-900/20"
              >
                เริ่มต้นค้นหาทัวร์
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
