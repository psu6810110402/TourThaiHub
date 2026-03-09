import BookingForm from "@/components/features/booking/BookingForm";
import { toursApi } from "@/lib/api";
import { notFound } from "next/navigation";

export default async function BookTourPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;

  try {
    const tourData = await toursApi.getTourById(resolvedParams.id);

    if (!tourData) {
      return notFound();
    }

    const tour = {
      ...tourData,
      name: tourData.name,
      schedules:
        tourData.schedules?.map((s: any) => ({
          id: s.id,
          startDate: s.startDate,
          availableSeats: s.maxSeats - s.bookedSeats,
          price: parseFloat(s.price || tourData.price),
        })) || [],
    };

    return (
      <div className="container mx-auto py-12 px-4">
        <BookingForm tour={tour as any} />
      </div>
    );
  } catch (error) {
    console.error("Failed to fetch tour for booking:", error);
    return notFound();
  }
}
