import { TourDetails } from "@/components/features/tours/TourDetails";
import { toursApi } from "@/lib/api";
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
    // Parse JSON strings from Prisma
    const tour = {
      ...tourData,
      title: tourData.name,
      price: parseFloat(tourData.price),
      image: tourData.images ? JSON.parse(tourData.images)[0] : null,
      images: tourData.images ? JSON.parse(tourData.images) : [],
      highlights: tourData.highlights ? JSON.parse(tourData.highlights) : [],
      included: tourData.included ? JSON.parse(tourData.included) : [],
      excluded: tourData.excluded ? JSON.parse(tourData.excluded) : [],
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
  } catch (error) {
    console.error("Failed to fetch tour details:", error);
    return notFound();
  }
}
