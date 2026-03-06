/* eslint-disable @typescript-eslint/no-explicit-any */
// frontend/src/app/(app)/tours/[id]/book/page.tsx
import BookingForm from "@/components/features/booking/BookingForm";

const MOCK_TOUR = {
    id: "tour-1",
    name: "แพ็กเกจทัวร์เชียงใหม่ 3 วัน 2 คืน (จองจริง)",
    schedules: [
        {
            id: "sch-1",
            startDate: new Date(Date.now() + 86400000 * 7).toISOString(),
            availableSeats: 10,
            price: 5900
        },
        {
            id: "sch-2",
            startDate: new Date(Date.now() + 86400000 * 14).toISOString(),
            availableSeats: 5,
            price: 5900
        },
    ],
};

export default async function BookTourPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params;

    // ในระบบจริง จะต้องดึงข้อมูล tour จาก API
    // const res = await fetch(`http://localhost:3000/api/tours/${resolvedParams.id}`);
    // const tour = await res.json();
    const tour = { ...MOCK_TOUR, id: resolvedParams.id };

    return (
        <div className="container mx-auto py-12 px-4">
            <BookingForm tour={tour as any} />
        </div>
    );
}
