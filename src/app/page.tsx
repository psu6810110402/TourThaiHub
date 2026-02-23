import React from 'react';

const Home: React.FC = () => {
  return (
    <div className="flex flex-col w-full">

      {/* 1. Hero Section & Search Bar */}
      <section
        className="relative h-screen bg-cover bg-center bg-no-repeat flex items-center justify-center"
        style={{ backgroundImage: `url('/Background.png')` }}
      >
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative z-10 text-center px-6">
          <h1 className="text-black text-3xl md:text-5xl font-bold drop-shadow-sm">
            TOUR THAI HUB
          </h1>
          <p className="mt-6 text-black/80 text-lg md:text-l max-w-2xl mx-auto">
            สัมผัสประสบการณ์การท่องเที่ยวเหนือระดับ ค้นหาทริปที่ใช่สำหรับคุณกับ ทัวร์ไทยฮับ
          </p>
        </div>

        <div className="absolute -bottom-10 left-1/2 transform -translate-x-1/2 w-full max-w-4xl px-4">
          <div className="bg-white p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-center gap-4 border border-gray-100">
            <div className="flex-1 flex items-center gap-3 w-full border-b md:border-b-0 md:border-r border-gray-100 pb-3 md:pb-0">
              <span className="text-green-500">📍</span>
              <div className="flex flex-col flex-1">
                <span className="text-[10px] uppercase text-gray-400 font-bold text-left">สถานที่</span>
                <input type="text" placeholder="ค้นหาสถานที่ที่คุณจะไป" className="outline-none text-gray-700 font-medium w-full" />
              </div>
            </div>
            <button className="bg-[#22C55E] text-white px-10 py-3.5 rounded-xl font-bold hover:bg-[#1ca850] transition-all w-full md:w-auto shadow-lg shadow-green-100">
              ค้นหา
            </button>
          </div>
        </div>
      </section>

      {/* 2. Popular Destinations Section */}
      <section className="pt-32 pb-16 px-4 max-w-7xl mx-auto w-full">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900">ค้นหาสถานที่ยอดฮิต</h2>
          <p className="text-gray-500 mt-2">รวมจุดเช็คอินสุดฮอตที่คุณไม่ควรพลาด</p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {['กรุงเทพ', 'กระบี่', 'ภูเก็ต', 'ขอนแก่น', 'เชียงใหม่'].map((city) => (
            <button
              key={city}
              className={`px-6 py-2 rounded-full text-sm font-medium border transition-all ${city === 'ภูเก็ต' ? 'bg-[#22C55E] text-white border-[#22C55E]' : 'bg-white text-gray-500 border-gray-200 hover:border-[#22C55E]'}`}
            >
              {city}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center bg-white rounded-[2rem] p-8 shadow-sm border border-gray-50">
          <img src="/Phuket.png" alt="Phuket" className="rounded-3xl w-full h-[400px] object-cover" />
          <div className="space-y-6">
            <h3 className="text-5xl font-bold text-gray-900">ภูเก็ต</h3>
            <p className="text-gray-600 leading-relaxed text-lg">สัมผัสความคลาสสิกที่ย่านเมืองเก่า เดินชมตึกสวยในสไตล์ชิโนโปรตุกีส สีสันสดใส และจิบกาแฟในคาเฟ่ชิคๆ</p>
            <div className="flex flex-wrap gap-4">
              <span className="bg-green-50 text-[#22C55E] px-4 py-2 rounded-lg text-sm font-semibold">🌱 สายธรรมชาติ</span>
              <span className="bg-green-50 text-[#22C55E] px-4 py-2 rounded-lg text-sm font-semibold">⛵ ทริปส่วนตัว</span>
            </div>
            <button className="bg-[#22C55E] text-white px-10 py-4 rounded-xl font-bold shadow-lg shadow-green-100 hover:bg-[#1ca850] transition-all">
              Book Now
            </button>
          </div>
        </div>
      </section>

      {/* 3. Trip Cards Grid (ส่วนที่คุณขาดไป) */}
      <section className="bg-gray-50 py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 mb-10 text-left">ทริปเพิ่มเติม</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: 'ทริปเกาะพีพี - อ่าวมาหยา', url: '/maya.jpg' },
              { name: 'ทริปกระบี่ - ทะเลแหวก', url: '/wang.jpg' },
              { name: 'ทริปเชียงใหม่ - ดอยสุเทพ', url: '/suthep.jpg' },
              { name: 'ทริปกรุงเทพ - วัดอรุณ', url: '/wat.jpg' }
            ].map((trip, index) => (
              <div key={index} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all border border-gray-100 group cursor-pointer">
                <div className="overflow-hidden h-48">
                  <img
                    src={trip.url}
                    className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                    alt={trip.name}
                  />
                </div>
                <div className="p-5 space-y-3">
                  <h4 className="font-bold text-gray-900">{trip.name}</h4>
                  <p className="text-xs text-gray-400">🕒 Duration: 12 hours | ⛵ Transport</p>
                  <div className="pt-4 border-t border-gray-100 flex justify-between items-center">
                    <span className="text-yellow-400 text-sm">★★★★☆</span>
                    <span className="text-[#22C55E] font-bold">฿1,200</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Gallery Section */}
      <section className="py-20 px-4 max-w-7xl mx-auto w-full">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">รูปภาพจากแกลเลอรี่</h2>
            <p className="text-gray-500 mt-2">สถานที่สวยงามพักผ่อนพร้อมรูปสวยๆ ให้คุณได้รับชม</p>
          </div>
          <button className="px-6 py-2 bg-gray-400 text-white rounded-lg text-sm font-medium hover:bg-gray-500 transition-colors">
            ดูทั้งหมด
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=400&q=80",
            "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=80",
            "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=400&q=80",
            "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80",
            "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=400&q=80",
            "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=400&q=80",
            "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=400&q=80",
            "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=400&q=80"
          ].map((imgUrl, index) => (
            <div key={index} className="aspect-square overflow-hidden rounded-2xl group cursor-pointer shadow-sm">
              <img
                src={imgUrl}
                alt={`gallery-${index}`}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};

export default Home;