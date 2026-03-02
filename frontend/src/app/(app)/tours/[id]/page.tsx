import { TourDetails } from "@/components/features/tours/TourDetails";
import { TourGallery } from "@/components/features/tours/TourGallery";
import { ScheduleTable } from "@/components/features/tours/ScheduleTable";

// Mock data for initial development (can be replaced by real API call)
const MOCK_TOUR = {
    id: "tour-1",
    title: "แพ็กเกจทัวร์เชียงใหม่ 3 วัน 2 คืน",
    description: "สัมผัสอากาศหนาวบนดอยอินทนนท์ ไหว้พระธาตุดอยสุเทพ และเดินเล่นถนนคนเดินท่าแพ",
    price: 5900,
    location: "เชียงใหม่",
    image: "https://images.unsplash.com/photo-1580628315180-2c7009477bfa?q=80&w=1200",
    type: "ทัวร์หมู่คณะ",
    category: "ธรรมชาติ และ วัฒนธรรม",
    province: "เชียงใหม่",
    region: "ภาคเหนือ",
    duration: "3 วัน 2 คืน",
    highlights: [
        "ชมพระอาทิตย์ขึ้นที่จุดชมวิวกิ่วแม่ปาน",
        "สักการะพระธาตุดอยสุเทพ",
        "ช้อปปิ้งของพื้นเมืองที่ถนนคนเดินท่าแพ"
    ],
    included: [
        "ที่พัก 2 คืน (ระดับ 4 ดาว)",
        "อาหาร 6 มื้อ",
        "ค่าเข้าชมสถานที่",
        "รถตู้ VIP พร้อมคนขับ",
        "ประกันอุบัติเหตุ"
    ],
    excluded: [
        "ค่าตั๋วเครื่องบินไป-กลับ",
        "ค่าใช้จ่ายส่วนตัวอื่นๆ"
    ],
    images: [
        "https://images.unsplash.com/photo-1580628315180-2c7009477bfa?q=80&w=1200",
        "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?q=80&w=1200",
        "https://images.unsplash.com/photo-1623944645062-09418af8d313?q=80&w=1200"
    ],
    schedules: [
        {
            id: "sch-1",
            startDate: new Date(Date.now() + 86400000 * 7).toISOString(),
            availableSeats: 10,
            maxSeats: 20,
            price: 5900
        },
        {
            id: "sch-2",
            startDate: new Date(Date.now() + 86400000 * 14).toISOString(),
            availableSeats: 0,
            maxSeats: 20,
            price: 5900
        },
        {
            id: "sch-3",
            startDate: new Date(Date.now() + 86400000 * 21).toISOString(),
            availableSeats: 5,
            maxSeats: 20,
            price: 6500
        }
    ]
};

export default async function TourDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params;
    // In a real scenario, fetch tour data based on resolvedParams.id
    // const res = await fetch(`http://localhost:3000/api/tours/${resolvedParams.id}`);
    // const tour = await res.json();
    const tour = MOCK_TOUR;

    return (
        <div className="container mx-auto py-8 px-4 sm:px-6 lg:px-8">
            {/* Gallery Section */}
            <section className="mb-12">
                <TourGallery images={tour.images || [tour.image || '']} />
            </section>

            {/* Details Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <TourDetails tour={tour} />
                </div>

                {/* Schedule Sidebar */}
                <div className="lg:col-span-1">
                    <div className="sticky top-24 bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                        <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                            <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm">🗓️</span>
                            รอบการเดินทาง
                        </h3>
                        <ScheduleTable schedules={tour.schedules} tourId={resolvedParams.id} />
                    </div>
                </div>
            </div>
        </div>
    );
}
