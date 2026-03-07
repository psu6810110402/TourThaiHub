import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Cookie,
  Shield,
  Server,
  Settings,
  ExternalLink,
  Mail,
  Phone,
  Globe,
} from "lucide-react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "นโยบายคุกกี้ (Cookie Policy) | TourThaiHub",
  description: "นโยบายการใช้คุกกี้ของเว็บไซต์ TourThaiHub",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-4xl mx-auto">
        {/* Back button */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-slate-500 hover:text-teal-600 transition-colors mb-8 font-medium bg-white px-4 py-2 rounded-full shadow-sm border border-slate-200 w-fit"
        >
          <ArrowLeft className="w-4 h-4" />
          กลับสู่หน้าหลัก
        </Link>

        {/* Header */}
        <div className="bg-white rounded-t-3xl border border-slate-200 p-8 sm:p-12 relative overflow-hidden shadow-sm">
          <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
            <Cookie className="w-64 h-64 text-teal-800" />
          </div>

          <div className="relative z-10 flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-teal-50 text-teal-600 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              นโยบายคุกกี้ (Cookie Policy)
            </h1>
          </div>
          <p className="text-slate-500 text-lg max-w-2xl leading-relaxed">
            อัปเดตล่าสุด:{" "}
            {new Date().toLocaleDateString("th-TH", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        {/* Content */}
        <div className="bg-white rounded-b-3xl border-x border-b border-slate-200 p-8 sm:p-12 shadow-lg shadow-slate-200/50 space-y-12">
          <section className="prose prose-slate prose-teal max-w-none">
            <p className="text-slate-600 leading-relaxed text-lg">
              เว็บไซต์ <strong>www.tourthaihub.com</strong> ("เว็บไซต์" หรือ
              "เรา") มีการใช้งานคุกกี้หรือเทคโนโลยีอื่นใดที่มีลักษณะใกล้เคียงกัน
              ("คุกกี้")
              เพื่อช่วยให้ผู้ใช้บริการได้รับประสบการณ์ที่ดีจากการใช้บริการ
              และช่วยให้เราสามารถพัฒนาคุณภาพของบริการให้ตอบสนองต่อความต้องการของผู้ใช้บริการได้ดียิ่งขึ้น
            </p>
            <p className="text-slate-600 leading-relaxed text-lg mt-4">
              เมื่อท่านเข้าใช้งานเว็บไซต์ของเรา
              โดยเราให้ความสำคัญอย่างเคร่งครัดเกี่ยวกับการคุ้มครองข้อมูลส่วนบุคคล
              ในกรณีที่ข้อมูลที่ถูกเก็บรวบรวมจากการใช้คุกกี้และเทคโนโลยีอื่นมีลักษณะเป็นข้อมูลส่วนบุคคลตามที่กฎหมายว่าด้วยการคุ้มครองข้อมูลส่วนบุคคล
              เราจะเก็บรวบรวมตามรายละเอียดที่ระบุในนโยบายคุ้มครองข้อมูลส่วนบุคคล
              (Privacy Policy) ของเรา
            </p>
          </section>

          {/* Section 1 */}
          <section>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold shrink-0">
                1
              </div>
              <h2 className="text-2xl font-bold text-slate-800">
                คุกกี้ (Cookies) คืออะไร?
              </h2>
            </div>
            <div className="pl-13 text-slate-600 leading-relaxed space-y-4">
              <p>
                คุกกี้ คือไฟล์ขนาดเล็กเพื่อจัดเก็บข้อมูลการเข้าใช้งานเว็บไซต์
                เช่น วันเวลา ลิงก์ที่คลิก หน้าที่เข้าชม เงื่อนไขการตั้งค่าต่าง ๆ
                โดยจะบันทึกลงไปในอุปกรณ์คอมพิวเตอร์
                หรือเครื่องมือสื่อสารที่เข้าใช้งานของท่าน เช่น โน้ตบุ๊ก แท็บเล็ต
                หรือ สมาร์ทโฟน ผ่านทางเว็บเบราว์เซอร์ในขณะที่ท่านเข้าสู่เว็บไซต์
              </p>
            </div>
          </section>

          {/* Section 2 */}
          <section>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold shrink-0">
                2
              </div>
              <h2 className="text-2xl font-bold text-slate-800">
                ข้อมูลที่เก็บรวบรวมจากการใช้งานคุกกี้
              </h2>
            </div>
            <div className="pl-13 text-slate-600 leading-relaxed space-y-6">
              <p>
                เมื่อท่านเข้าเยี่ยมชมเว็บไซต์ของเรา
                เราจะทำการจดจำและบันทึกข้อมูลที่เบราว์เซอร์ (Browser)
                ของท่านส่งเข้ามาโดยอัตโนมัติ ได้แก่:
              </p>

              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <li className="flex gap-3 items-start bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <Server className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                  <span>
                    ที่อยู่ไอพีแอดเดรส (IP Address & MAC Address)
                    ของคอมพิวเตอร์ของท่าน
                  </span>
                </li>
                <li className="flex gap-3 items-start bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <Globe className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                  <span>
                    ชนิดของและเวอร์ชันของเบราว์เซอร์ (Browser) ที่ท่านใช้งาน
                  </span>
                </li>
                <li className="flex gap-3 items-start bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <ExternalLink className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                  <span>
                    หน้าเว็บไซต์ที่ท่านเข้าชม หรือติดตามในเว็บไซต์ของเรา
                  </span>
                </li>
                <li className="flex gap-3 items-start bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <Server className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                  <span>
                    เวลาที่ใช้ในการชมหน้าเว็บไซต์ สินค้า บริการ ข้อมูลที่ค้นหา
                    และข้อมูลทางสถิติอื่น ๆ
                  </span>
                </li>
              </ul>

              <div className="bg-teal-50 border-l-4 border-teal-500 p-4 rounded-r-xl">
                <p className="text-teal-800">
                  ข้อมูลต่าง ๆ เหล่านี้ จะถูกจัดเก็บเพื่อการวิเคราะห์ ประเมินผล
                  และช่วยในการศึกษาพฤติกรรมของผู้เยี่ยมชมเว็บไซต์โดยรวม
                  เพื่อนำไปพัฒนาคุณภาพเว็บไซต์ให้สามารถใช้งานได้ง่าย รวดเร็ว
                  และมีประสิทธิภาพยิ่งขึ้นเพื่อตรงตามความต้องการของท่านได้ดียิ่งขึ้น
                </p>
              </div>
            </div>
          </section>

          {/* Section 3 */}
          <section>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold shrink-0">
                3
              </div>
              <h2 className="text-2xl font-bold text-slate-800">
                ประเภทของคุกกี้ที่ใช้
              </h2>
            </div>
            <div className="pl-13 space-y-6">
              <p className="text-slate-600 leading-relaxed mb-6">
                เว็บไซต์นี้ใช้คุกกี้หลายประเภท ซึ่งถูกตั้งค่าด้วยเว็บไซต์ของเรา
                ดังนี้
              </p>

              <div className="grid grid-cols-1 gap-6">
                {[
                  {
                    title:
                      "1. คุกกี้ที่มีความจำเป็น (Strictly Necessary Cookies)",
                    desc: "คุกกี้ประเภทนี้ช่วยให้ท่านสามารถเข้าถึงข้อมูลและใช้งานเว็บไซต์ได้ เช่น การลงชื่อเข้าใช้เว็บไซต์ หรือการสั่งซื้อสินค้า เพื่อให้เว็บไซต์สามารถทำงานได้เป็นปกติ มีความปลอดภัย ซึ่งท่านจะไม่สามารถปิดการใช้งานของคุกกี้ประเภทนี้ได้",
                    color: "bg-red-50 text-red-700 border-red-200",
                  },
                  {
                    title:
                      "2. คุกกี้เพื่อการวิเคราะห์และประเมินผลการใช้งาน (Performance Cookies)",
                    desc: "คุกกี้ประเภทนี้ช่วยเสริมประสิทธิภาพในการใช้บริการ เพื่อรวบรวมข้อมูลทางสถิติเกี่ยวกับการสนใจและพฤติกรรมการเยี่ยมชมเว็บไซต์ อีกทั้งยังใช้ข้อมูลนี้เพื่อการปรับปรุงและพัฒนาการทำงานของเว็บไซต์เพื่อให้มีคุณภาพดีขึ้นและมีความเหมาะสมมากขึ้น ข้อมูลที่เก็บรวบรวมเป็นข้อมูลที่ไม่สามารถระบุตัวตนได้",
                    color: "bg-blue-50 text-blue-700 border-blue-200",
                  },
                  {
                    title: "3. คุกกี้เพื่อการใช้งานเว็บไซต์ (Function Cookies)",
                    desc: "คุกกี้ประเภทนี้จะช่วยให้เว็บไซต์ จดจำตัวเลือกต่าง ๆ ที่ท่านได้ตั้งค่าไว้และปรับเปลี่ยนไปตามพฤติกรรมและความพึงพอใจของผู้ใช้เว็บไซต์ เช่น จดจำการล็อกอินของท่าน, จดจำการตั้งค่าภาษา เพื่ออำนวยความสะดวกเมื่อท่านกลับเข้ามาใช้งานเว็บไซต์",
                    color: "bg-indigo-50 text-indigo-700 border-indigo-200",
                  },
                  {
                    title:
                      "4. คุกกี้เพื่อการโฆษณาไปยังกลุ่มเป้าหมาย (Targeting Cookies)",
                    desc: "คุกกี้ประเภทนี้เป็นคุกกี้ที่เกิดจากการเชื่อมโยงเว็บไซต์ของบุคคลที่สาม เช่น Google Analytics, Facebook Pixels เพื่อเก็บข้อมูลการเข้าใช้งานเพื่อให้เข้าใจความต้องการของท่านและใช้ในการปรับปรุงและพัฒนาเว็บไซต์ รวมถึงการโฆษณาให้เหมาะสมกับความสนใจของท่าน",
                    color: "bg-orange-50 text-orange-700 border-orange-200",
                  },
                ].map((cookie, idx) => (
                  <div
                    key={idx}
                    className={`p-6 rounded-2xl border ${cookie.color}`}
                  >
                    <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
                      <Cookie className="w-5 h-5 opacity-70" />
                      {cookie.title}
                    </h3>
                    <p className="opacity-90 leading-relaxed">{cookie.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Section 4 */}
          <section>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold shrink-0">
                4
              </div>
              <h2 className="text-2xl font-bold text-slate-800">
                การตั้งค่าและการปฏิเสธคุกกี้
              </h2>
            </div>
            <div className="pl-13 text-slate-600 leading-relaxed space-y-6">
              <p>
                ท่านสามารถเลือกปฏิเสธการทำงานของคุกกี้ได้ตามความต้องการของท่าน
                โดยการตั้งค่าเบราว์เซอร์หรือการตั้งค่าความเป็นส่วนตัวของท่าน
                เพื่อระงับการเก็บรวบรวมข้อมูลโดยคุกกี้ในอนาคต อย่างไรก็ตาม
                หากท่านตั้งค่าเบราว์เซอร์ด้วยการปฏิเสธการทำงานของคุกกี้ทั้งหมด
                ท่านอาจไม่สามารถใช้งานฟังก์ชันบางอย่างหรือทั้งหมดบนเว็บไซต์ของเราได้อย่างมีประสิทธิภาพ
              </p>

              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-slate-500" />
                  วิธีการตั้งค่าคุกกี้ในเบราว์เซอร์ต่างๆ
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  {[
                    "การตั้งค่าคุกกี้ใน Chrome",
                    "การตั้งค่าคุกกี้ใน Safari และ iOS",
                    "การตั้งค่าคุกกี้ใน Microsoft Edge",
                    "การตั้งค่าคุกกี้ใน Firefox",
                    "การตั้งค่าคุกกี้ใน Opera",
                  ].map((browser, idx) => (
                    <li
                      key={idx}
                      className="flex items-center gap-2 hover:text-teal-600 transition-colors cursor-pointer"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                      {browser}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Section 5 & 6 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <section className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <h2 className="text-xl font-bold text-slate-800 mb-4">
                5. การเชื่อมโยงข้อมูลกับเว็บไซต์อื่น
              </h2>
              <p className="text-slate-600 leading-relaxed text-sm">
                เว็บไซต์ของเราอาจมีการเชื่อมโยงไปยังเว็บไซต์หรือโซเชียลมีเดียของบุคคลภายนอก
                ซึ่งเว็บไซต์เหล่านั้นจะมีการกำหนดและตั้งค่าคุกกี้ขึ้นมาเอง
                เราไม่สามารถควบคุมหรือรับผิดชอบต่อคุกกี้เหล่านั้นได้
                ขอแนะนำให้ท่านเข้าไปอ่านนโยบายการใช้คุกกี้ของบุคคลภายนอกเหล่านั้นด้วย
              </p>
            </section>

            <section className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <h2 className="text-xl font-bold text-slate-800 mb-4">
                6. การแก้ไขเปลี่ยนแปลงนโยบาย
              </h2>
              <p className="text-slate-600 leading-relaxed text-sm">
                นโยบายคุกกี้นี้อาจมีการปรับปรุงแก้ไขหรือเปลี่ยนแปลงตามความเหมาะสมเพื่อให้เป็นไปตามกฎหมายว่าด้วยการคุ้มครองข้อมูลส่วนบุคคลหรือกฎหมายอื่นที่เกี่ยวข้อง
                เราจึงขอแนะนำให้ท่านตรวจสอบการเปลี่ยนแปลงนโยบายคุกกี้ฉบับนี้เป็นระยะ
                ๆ
              </p>
            </section>
          </div>

          {/* Section 7 - Contact */}
          <section className="mt-8 border-t border-slate-200 pt-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-600 font-bold shrink-0">
                7
              </div>
              <h2 className="text-2xl font-bold text-slate-800">
                รายละเอียดการติดต่อ
              </h2>
            </div>
            <div className="pl-13 text-slate-600 leading-relaxed">
              <p className="mb-6">
                หากมีคำถาม ข้อเสนอแนะ
                หรือต้องการรายละเอียดเพิ่มเติมเกี่ยวกับนโยบายคุกกี้
                โปรดติดต่อผู้ควบคุมข้อมูลส่วนบุคคล
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-4 p-4 border border-slate-200 rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm mb-1">
                      อีเมลติดต่อ
                    </h4>
                    <p className="text-sm text-slate-500 break-all">
                      support@tourthaihub.com
                    </p>
                    <p className="text-sm text-slate-500 break-all">
                      privacy@tourthaihub.com
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 border border-slate-200 rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-10 h-10 bg-green-50 text-green-600 rounded-full flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm mb-1">
                      เบอร์โทรศัพท์
                    </h4>
                    <p className="text-sm text-slate-500">02-xxx-xxxx</p>
                    <p className="text-sm text-slate-500">08x-xxx-xxxx</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
