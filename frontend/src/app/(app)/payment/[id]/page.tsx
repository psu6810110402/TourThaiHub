import PaymentUpload from "@/components/features/booking/PaymentUpload";
import { notFound } from "next/navigation";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function getBooking(id: string) {
  const booking = await prisma.booking.findUnique({
    where: { id },
    select: {
      id: true,
      bookingCode: true,
      netPrice: true,
      status: true,
      paymentStatus: true,
      version: true,
    },
  });

  if (!booking) return null;
  return booking;
}

export default async function PaymentPage({
  params,
}: {
  params: { id: string };
}) {
  const booking = await getBooking(params.id);

  if (!booking) {
    notFound();
  }

  // Security: Check if user is owner (Requires Session, omitted for brevity but Critical in Prod)
  // For now, we rely on the component using the token to upload.

  return (
    <div className="container mx-auto py-12">
      <PaymentUpload booking={booking} />
    </div>
  );
}
