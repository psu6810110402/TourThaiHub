"use client";

import { useState } from "react";

interface Booking {
  id: string;
  bookingCode: string;
  netPrice: number; // Decimal in Prisma is string or number, assuming serializer handles it. Let's use any or check serialization.
  // Actually, serialization from Prisma often creates strings for Decimals.
  // Let's use 'any' for netPrice to be safe or string | number.
  status: string;
  paymentStatus: string;
  version: number;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function PaymentUpload({ booking }: { booking: Booking | any }) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);

    const formData = new FormData();
    formData.append("slip", file);
    formData.append("version", booking.version.toString()); // Optimistic Locking

    try {
      const res = await fetch(`/api/bookings/${booking.id}/payment`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`, // Assuming token storage
        },
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Upload failed");
      }

      setSuccess(true);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      alert(`Upload Failed: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center p-8 bg-green-50 rounded-lg">
        <h2 className="text-2xl font-bold text-green-700 mb-2">
          Payment Submitted!
        </h2>
        <p className="text-gray-600">
          Your slip has been uploaded and is waiting for verification.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md border">
      <h2 className="text-xl font-bold mb-4">Complete Payment</h2>
      <div className="mb-4 p-4 bg-gray-50 rounded text-sm">
        <p>
          <strong>Booking ID:</strong> {booking.bookingCode}
        </p>
        <p>
          <strong>Total:</strong> {booking.netPrice} THB
        </p>
        <p className="mt-2 text-red-500 text-xs">
          Please transfer within 15 minutes to avoid cancellation.
        </p>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">
          Upload Transfer Slip
        </label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        />
        <p className="mt-1 text-xs text-gray-400">Max 5MB. JPG/PNG only.</p>
      </div>

      <button
        onClick={handleUpload}
        disabled={!file || uploading}
        className="w-full py-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700 disabled:opacity-50"
      >
        {uploading ? "Uploading..." : "Submit Payment"}
      </button>
    </div>
  );
}
