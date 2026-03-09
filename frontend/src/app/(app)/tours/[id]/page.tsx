import { TourDetails } from "@/components/features/tours/TourDetails";

// Mock data for initial development
const MOCK_TOUR = {
    id: "tour-1",
    title: "แพ็กเกจทัวร์เชียงใหม่ 3 วัน 2 คืน",
    description: "สัมผัสอากาศหนาวบนดอยอินทนนท์ สักการะพระธาตุดอยสุเทพ และเดินเล่นถนนคนเดินท่าแพ พร้อมที่พักระดับ 4 ดาวและบริการรถตู้ VIP ตลอดการเดินทาง",
    price: 5900,
    location: "เชียงใหม่",
    image: "https://images.unsplash.com/photo-1580628315180-2c7009477bfa?q=80&w=1200",
    type: "ทัวร์หมู่คณะ",
    category: "ธรรมชาติ และ วัฒนธรรม",
    province: "เชียงใหม่",
    region: "ภาคเหนือ",
    duration: "3 วัน 2 คืน",
    foodDetail: "รวมอาหาร 6 มื้อ",
    highlights: [
        "ชมพระอาทิตย์ขึ้นที่จุดชมวิวกิ่วแม่ปาน",
        "สักการะพระธาตุดอยสุเทพ",
        "ช้อปปิ้งของพื้นเมืองที่ถนนคนเดินท่าแพ"
    ],
    included: [
        "ที่พัก 2 คืน (ระดับ 4 ดาว)",
        "อาหาร 6 มื้อ",
        "ค่าเข้าชมสถานที่ต่างๆ ตามโปรแกรม",
        "รถตู้ VIP พร้อมคนขับ",
        "ประกันอุบัติเหตุวงเงิน 1,000,000 บาท"
    ],
    excluded: [
        "ค่าตั๋วเครื่องบินไป-กลับ",
        "ค่าใช้จ่ายส่วนตัวอื่นๆ เช่น ค่าซักรีด ค่าโทรศัพท์",
        "ภาษีมูลค่าเพิ่ม 7%"
    ],
    images: [
        "https://images.unsplash.com/photo-1580628315180-2c7009477bfa?q=80&w=1200",
        "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?q=80&w=1200",
        "https://images.unsplash.com/photo-1623944645062-09418af8d313?q=80&w=1200",
        "https://images.unsplash.com/photo-1528127269322-539801943592?q=80&w=1200"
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
    // In a real scenario, fetch tour data based on resolvedParams.id
    // const res = await fetch(`http://localhost:3000/api/tours/${(await params).id}`);
    const tour = MOCK_TOUR;

    return (
        <main className="min-h-screen bg-slate-50/50">
            <TourDetails tour={tour} />
        </main>
    );
}
