import { TourDetails } from "@/components/features/tours/TourDetails";
import { adminApi } from "@/lib/admin.api"; // นำเข้า API สำหรับดึงข้อมูลทัวร์
import { notFound } from "next/navigation";

export default async function TourDetailPage({ params }: { params: Promise<{ id: string }> }) {
    // 1. รอรับ ID จาก params
    const resolvedParams = await params;
    const tourId = resolvedParams.id;

    try {
        // 2. ดึงข้อมูลทัวร์จริงจาก Backend (Task 3.1)
        const tour = await adminApi.getTourById(tourId);

        // 3. ถ้าไม่มีข้อมูลทัวร์นี้ ให้แสดงหน้า 404
        if (!tour) {
            return notFound();
        }

        return (
            <main className="min-h-screen bg-slate-50/50">
                {/* 4. ส่งข้อมูลทัวร์จริงไปยัง Component แสดงผล */}
                <TourDetails tour={tour} />
            </main>
        );
    } catch (error: any) {
        console.warn("Error fetching tour:", error.message || error);
        return (
            <div className="flex flex-col items-center justify-center min-h-screen">
                <h2 className="text-xl font-semibold text-slate-800">เกิดข้อผิดพลาดในการโหลดข้อมูล</h2>
                <p className="text-slate-500">กรุณาลองใหม่อีกครั้งภายหลัง</p>
            </div>
        );
    }
}