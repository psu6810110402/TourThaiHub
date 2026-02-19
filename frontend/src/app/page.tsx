/*export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm lg:flex">
        <h1 className="text-4xl font-bold">Welcome to TourThaiHub</h1>
        <p className="fixed left-0 top-0 flex w-full justify-center border-b border-gray-300 bg-gradient-to-b from-zinc-200 pb-6 pt-8 backdrop-blur-2xl dark:border-neutral-800 dark:bg-zinc-800/30 dark:from-inherit lg:static lg:w-auto  lg:rounded-xl lg:border lg:bg-gray-200 lg:p-4 lg:dark:bg-zinc-800/30">
          Get started by editing&nbsp;
          <code className="font-mono font-bold">src/app/page.tsx</code>
        </p>
      </div>
    </main>
  );
}*/
'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchTours } from '@/lib/api';

export default function HomePage() {
  const { data: tours, isLoading, isError } = useQuery({
    queryKey: ['tours'],
    queryFn: () => fetchTours(),
  });

  if (isLoading) return <div className="p-20 text-center">กำลังเตรียมข้อมูลทัวร์...</div>;

  return (
    <main className="bg-white min-h-screen font-sans">
      {/*  */}
      <section className="relative h-[550px] flex items-center justify-center text-white">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1506929197314-ec2982ec838a')] bg-cover bg-center">
          <div className="absolute inset-0 bg-teal-900/20"></div>
        </div>
        <div className="relative text-center z-10">
          <h1 className="text-6xl font-bold mb-4 tracking-tight">TOUR THAI HUB</h1>
          <p className="text-xl opacity-90">ค้นพบทริปที่ใช่ ในสไตล์ที่คุณชอบ</p>
        </div>
      </section>

      {/*  */}
      <div className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {Array.isArray(tours) ? tours.map((tour: any) => (
            <div key={tour.id} className="group cursor-pointer">
              <div className="relative h-64 rounded-3xl overflow-hidden mb-4 shadow-md">
                <img 
                src={tour.images && tour.images.length > 0 ? tour.images[0] : ""} 
                alt={tour.name}
                className="w-full h-48 object-cover rounded-t-3xl"
                
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  const retryCount = parseInt(target.getAttribute('data-retry') || '0');

                  if (retryCount < 3) {
                    target.setAttribute('data-retry', (retryCount + 1).toString());
                    target.src = '/images/placeholder-tour.jpg'; 
                    console.warn(`[Retry ${retryCount + 1}] กำลังพยายามโหลดรูปใหม่สำหรับ: ${tour.name}`);
                  } else {
                    target.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
                    target.className += " bg-gray-100"; 
                    console.error(`หยุดการโหลดรูปภาพของ ${tour.name} หลังจากพยายามครบ 3 ครั้ง`);
                  }
                }}
              />
              </div>
              <h3 className="font-bold text-lg mb-1">{tour.name}</h3>
              <p className="text-gray-500 text-sm mb-2">📍 {tour.location}</p>
              <p className="text-teal-600 font-bold text-xl">
                {Number(tour.price).toLocaleString()} ฿
              </p>
            </div>
          )): <p>ไม่พบข้อมูลทัวร์ในขณะนี้</p>}
        </div>
      </div>
    </main>
  );
}