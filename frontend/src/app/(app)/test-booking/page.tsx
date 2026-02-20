import BookingForm from "@/components/features/booking/BookingForm";

const MOCK_TOUR = {
  id: "mock-tour-id",
  name: "Amazing Bangkok Tour (Test)",
  schedules: [
    {
      id: "schedule-1",
      startDate: new Date().toISOString(),
      availableSeats: 10,
    },
    {
      id: "schedule-2",
      startDate: new Date(Date.now() + 86400000).toISOString(),
      availableSeats: 5,
    },
  ],
};

export default function TestBookingPage() {
  return (
    <div className="container mx-auto py-12">
      <h1 className="text-3xl font-bold mb-8 text-center">Test Booking Flow</h1>
      <BookingForm tour={MOCK_TOUR} />
    </div>
  );
}
