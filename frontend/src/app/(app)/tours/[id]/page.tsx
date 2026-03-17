import { TourDetails } from "@/components/features/tours/TourDetails";
import { toursApi } from "@/lib/api";
import { safeParse } from "@/lib/utils";
import { notFound } from "next/navigation";

export default async function TourDetailPage({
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

    // Map backend data to the interface expected by TourDetails
    // Use safeParse to handle both JSON strings and objects from Prisma
    const tour = {
      ...tourData,
      title: tourData.name,
      price: parseFloat(tourData.price),
      image: tourData.images ? safeParse(tourData.images)[0] : null,
      images: tourData.images ? safeParse(tourData.images) : [],
      highlights: tourData.highlights ? safeParse(tourData.highlights) : [],
      included: tourData.included ? safeParse(tourData.included) : [],
      excluded: tourData.excluded ? safeParse(tourData.excluded) : [],
      schedules:
        tourData.schedules?.map((s: any) => ({
          ...s,
          price: parseFloat(s.price || tourData.price),
          availableSeats: s.maxSeats - s.bookedSeats,
        })) || [],
    };

    return (
      <main className="min-h-screen bg-slate-50/50">
        <TourDetails tour={tour} />
      </main>
    );
  } catch (error: any) {
    const message = error.response?.data?.message || error.message || "Unknown error";
    console.error("Failed to fetch tour details:", message);
    return notFound();
  }
}
