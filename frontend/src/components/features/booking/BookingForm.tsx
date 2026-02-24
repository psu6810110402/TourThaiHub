"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { v4 as uuidv4 } from "uuid";
import { format } from "date-fns";

type BookingStep = "SCHEDULE" | "PAX" | "ATTENDEES" | "CONTACT" | "SUMMARY";

interface Schedule {
  id: string;
  startDate: string;
  availableSeats: number;
}

interface Tour {
  id: string;
  name: string;
  schedules: Schedule[];
}

interface Attendee {
  firstName: string;
  lastName: string;
  gender: string;
  dateOfBirth: string;
  allergyId: string | null;
}

export default function BookingForm({ tour }: { tour: Tour }) {
  const router = useRouter();
  const [step, setStep] = useState<BookingStep>("SCHEDULE");
  const [idempotencyKey, setIdempotencyKey] = useState("");
  const [loading, setLoading] = useState(false);

  // Form State
  const [selectedSchedule, setSelectedSchedule] = useState<string | null>(null);
  const [totalPeople, setTotalPeople] = useState(1);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [contact, setContact] = useState({
    name: "",
    email: "",
    phone: "",
    specialRequest: "",
  });

  useEffect(() => {
    // Generate or retrieve idempotency key on mount
    const key = localStorage.getItem("booking_idempotency_key") || uuidv4();
    localStorage.setItem("booking_idempotency_key", key);
    setIdempotencyKey(key);
  }, []);

  const handleNext = () => {
    if (step === "SCHEDULE" && selectedSchedule) setStep("PAX");
    else if (step === "PAX") {
      // Initialize attendees array if needed
      if (attendees.length !== totalPeople) {
        setAttendees(
          Array(totalPeople).fill({
            firstName: "",
            lastName: "",
            gender: "MALE",
            dateOfBirth: "",
            allergyId: null,
          }),
        );
      }
      setStep("ATTENDEES");
    } else if (step === "ATTENDEES") setStep("CONTACT");
    else if (step === "CONTACT") setStep("SUMMARY");
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey,
          scheduleId: selectedSchedule,
          totalPeople,
          attendees,
          contactName: contact.name,
          contactEmail: contact.email,
          contactPhone: contact.phone,
          specialRequest: contact.specialRequest,
        }),
      });

      if (!res.ok) throw new Error("Booking Failed");

      const data = await res.json();
      localStorage.removeItem("booking_idempotency_key"); // Clear key on success
      router.push(`/payment/${data.id}`);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      alert(error.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6">Booking: {tour.name}</h2>

      {/* Step Indicators */}
      <div className="flex justify-between mb-8 text-sm font-medium text-gray-500">
        <span className={step === "SCHEDULE" ? "text-primary" : ""}>
          1. Date
        </span>
        <span className={step === "PAX" ? "text-primary" : ""}>2. People</span>
        <span className={step === "ATTENDEES" ? "text-primary" : ""}>
          3. Info
        </span>
        <span className={step === "CONTACT" ? "text-primary" : ""}>
          4. Contact
        </span>
      </div>

      {step === "SCHEDULE" && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Select Schedule</h3>
          {/* Mock Schedule Select */}
          <select
            className="w-full p-2 border rounded"
            onChange={(e) => setSelectedSchedule(e.target.value)}
            value={selectedSchedule || ""}
          >
            <option value="">Select a date...</option>
            {tour.schedules?.map((sch: Schedule) => (
              <option key={sch.id} value={sch.id}>
                {format(new Date(sch.startDate), "PPP")} ({sch.availableSeats}{" "}
                seats left)
              </option>
            ))}
          </select>
        </div>
      )}

      {step === "PAX" && (
        <div>
          <h3 className="text-lg font-semibold mb-4">How many people?</h3>
          <input
            type="number"
            min="1"
            max="10"
            className="w-full p-2 border rounded"
            value={totalPeople}
            onChange={(e) => setTotalPeople(parseInt(e.target.value))}
          />
        </div>
      )}

      {step === "ATTENDEES" && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Traveler Information</h3>
          {attendees.map((attendee, idx) => (
            <div key={idx} className="p-4 border rounded bg-gray-50">
              <h4 className="font-medium mb-2">Traveler {idx + 1}</h4>
              <div className="grid grid-cols-2 gap-4">
                <input
                  placeholder="First Name"
                  className="p-2 border rounded"
                  value={attendee.firstName}
                  onChange={(e) => {
                    const newAttendees = [...attendees];
                    newAttendees[idx] = {
                      ...attendee,
                      firstName: e.target.value,
                    };
                    setAttendees(newAttendees);
                  }}
                />
                <input
                  placeholder="Last Name"
                  className="p-2 border rounded"
                  value={attendee.lastName}
                  onChange={(e) => {
                    const newAttendees = [...attendees];
                    newAttendees[idx] = {
                      ...attendee,
                      lastName: e.target.value,
                    };
                    setAttendees(newAttendees);
                  }}
                />
                <select
                  className="p-2 border rounded"
                  value={attendee.gender}
                  onChange={(e) => {
                    const newAttendees = [...attendees];
                    newAttendees[idx] = { ...attendee, gender: e.target.value };
                    setAttendees(newAttendees);
                  }}
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                </select>
                <input
                  type="date"
                  className="p-2 border rounded"
                  placeholder="Date of Birth"
                  value={attendee.dateOfBirth}
                  onChange={(e) => {
                    const newAttendees = [...attendees];
                    newAttendees[idx] = {
                      ...attendee,
                      dateOfBirth: e.target.value,
                    };
                    setAttendees(newAttendees);
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ... (Implement Contact & Summary steps similarly) ... */}

      <div className="mt-8 flex justify-end gap-4">
        {step !== "SCHEDULE" && (
          <button
            onClick={() => setStep("SCHEDULE")}
            className="px-4 py-2 text-gray-600"
          >
            Back
          </button>
        )}
        {step !== "SUMMARY" ? (
          <button
            onClick={handleNext}
            disabled={!selectedSchedule}
            className="px-6 py-2 bg-primary text-white rounded disabled:opacity-50"
          >
            Next
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-6 py-2 bg-green-600 text-white rounded disabled:opacity-50"
          >
            {loading ? "Booking..." : "Confirm Booking"}
          </button>
        )}
      </div>
    </div>
  );
}
