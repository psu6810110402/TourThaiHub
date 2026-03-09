// frontend/src/app/(app)/tours/[id]/book/page.tsx
import BookingForm from "@/components/features/booking/BookingForm";
import { adminApi } from "@/lib/admin.api";
import { notFound } from "next/navigation";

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
    const { id } = await params;

    try {
        const tour = await adminApi.getTourById(id);

        if (!tour) {
            return notFound();
        }

        return (
            <div className="container mx-auto py-12 px-4">
                <BookingForm tour={tour} />
            </div>
        );
    } catch (error) {
        console.error("Error fetching tour for booking:", error);
        return notFound();
    }
}
