import { TourDetails } from "@/components/features/tours/TourDetails";

export default function Page() {
    const mockTour = {
        id: "1",
        title: "Test Tour",
        description: "Description here",
        price: 1000,
        location: "Bangkok",
        image: "/chiangmai.png"
    };

    return <TourDetails tour={mockTour} />;
}