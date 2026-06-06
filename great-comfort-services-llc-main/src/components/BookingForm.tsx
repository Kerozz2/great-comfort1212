"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarCheck, MapPin } from "lucide-react";
import { DatePickerField } from "@/components/DatePickerField";
import { vehicles } from "@/lib/brand";

type BookingType = "regular" | "short" | "special";
type TripType = "round" | "oneway";
type BookingFormInitialValues = Partial<Record<string, string>>;

const fieldClass = "rounded-md border border-slate-200 px-3 py-2 outline-none focus:border-[#d4af37]";

function validBookingType(value: string | undefined): BookingType {
  return value === "short" || value === "special" ? value : "regular";
}

function validVehicleType(value: string | undefined): keyof typeof vehicles {
  return value === "suv" || value === "van" ? value : "sedan";
}

export function BookingForm({ initialValues = {} }: { initialValues?: BookingFormInitialValues }) {
  const router = useRouter();
  const [bookingType, setBookingType] = useState<BookingType>(() => validBookingType(initialValues.bookingType));
  const [tripType, setTripType] = useState<TripType>("round");
  const [vehicleType, setVehicleType] = useState<keyof typeof vehicles>(() => validVehicleType(initialValues.vehicleType));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    const payload = {
      ...Object.fromEntries(new FormData(event.currentTarget)),
      bookingType,
      tripType,
      vehicleType,
    };

    const response = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();

    if (!response.ok) {
      setSubmitting(false);
      setError(data.error ?? "Could not save this booking.");
      return;
    }

    router.push(`/booking/${data.booking.id}`);
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-8">
      <section className="grid gap-3">
        <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-[#0a2647]">
          <CalendarCheck size={16} />
          Service type
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {[
            ["regular", "Regular trip"],
            ["short", "Short distance"],
            ["special", "Special event"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setBookingType(value as BookingType)}
              className={`rounded-md border px-4 py-3 text-left text-sm font-semibold transition ${
                bookingType === value ? "border-[#d4af37] bg-[#fff8eb] text-[#0a2647]" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="grid gap-4 rounded-md border border-slate-200 bg-white p-5">
        <h2 className="text-xl font-bold text-[#0a2647]">Passenger information</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium text-slate-700">
            First name
            <input name="firstName" required className={fieldClass} />
          </label>
          <label className="grid gap-1 text-sm font-medium text-slate-700">
            Last name
            <input name="lastName" required className={fieldClass} />
          </label>
          <label className="grid gap-1 text-sm font-medium text-slate-700">
            Phone
            <input name="phone" type="tel" required className={fieldClass} />
          </label>
          <label className="grid gap-1 text-sm font-medium text-slate-700">
            Email
            <input name="email" type="email" className={fieldClass} />
          </label>
          <label className="grid gap-1 text-sm font-medium text-slate-700">
            Relationship
            <select name="relation" className={fieldClass}>
              <option value="">Select</option>
              <option>Self</option>
              <option>Family</option>
              <option>Friend</option>
              <option>Colleague</option>
              <option>Other</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium text-slate-700">
            Passengers
            <input name="passengers" type="number" min="1" max="10" defaultValue={initialValues.passengers ?? "1"} required className={fieldClass} />
          </label>
        </div>
      </section>

      <section className="grid gap-4 rounded-md border border-slate-200 bg-white p-5">
        <h2 className="flex items-center gap-2 text-xl font-bold text-[#0a2647]">
          <MapPin size={20} />
          Trip details
        </h2>
        {bookingType !== "short" ? (
          <>
            <div className="grid gap-3 md:grid-cols-2">
              <button
                type="button"
                onClick={() => setTripType("round")}
                className={`rounded-md border px-4 py-3 text-left text-sm font-semibold ${tripType === "round" ? "border-[#d4af37] bg-[#fff8eb]" : "border-slate-200"}`}
              >
                Round trip
              </button>
              <button
                type="button"
                onClick={() => setTripType("oneway")}
                className={`rounded-md border px-4 py-3 text-left text-sm font-semibold ${tripType === "oneway" ? "border-[#d4af37] bg-[#fff8eb]" : "border-slate-200"}`}
              >
                One way
              </button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="grid gap-1 text-sm font-medium text-slate-700">
                Pick-up date
                <DatePickerField name="pickupDate" defaultValue={initialValues.pickupDate} placeholder="Select pickup date" />
              </label>
              <label className="grid gap-1 text-sm font-medium text-slate-700">
                Pick-up time
                <input name="pickupTime" type="time" required defaultValue={initialValues.pickupTime} className={fieldClass} />
              </label>
              <label className="grid gap-1 text-sm font-medium text-slate-700 md:col-span-2">
                Pick-up location
                <input name="pickupLocation" required placeholder="Start address" defaultValue={initialValues.pickupLocation} className={fieldClass} />
              </label>
              {bookingType === "special" ? (
                <label className="grid gap-1 text-sm font-medium text-slate-700 md:col-span-2">
                  Event name
                  <input name="eventName" placeholder="Event, venue, or occasion" className={fieldClass} />
                </label>
              ) : null}
              <label className="grid gap-1 text-sm font-medium text-slate-700 md:col-span-2">
                Drop-off address
                <input name="dropoffAddress" required placeholder="Destination address" defaultValue={initialValues.dropoffAddress} className={fieldClass} />
              </label>
              {tripType === "round" ? (
                <>
                  <label className="grid gap-1 text-sm font-medium text-slate-700">
                    Return date
                    <DatePickerField name="returnDate" placeholder="Select return date" />
                  </label>
                  <label className="grid gap-1 text-sm font-medium text-slate-700">
                    Return time
                    <input name="returnTime" type="time" required className={fieldClass} />
                  </label>
                  <label className="grid gap-1 text-sm font-medium text-slate-700">
                    Return pickup
                    <input name="returnPickup" required className={fieldClass} />
                  </label>
                  <label className="grid gap-1 text-sm font-medium text-slate-700">
                    Return drop-off
                    <input name="returnDropoff" required className={fieldClass} />
                  </label>
                </>
              ) : null}
              <label className="grid gap-1 text-sm font-medium text-slate-700">
                Estimated miles
                <input name="totalMiles" type="number" min="0" step="0.1" defaultValue="20" className={fieldClass} />
              </label>
              <label className="grid gap-1 text-sm font-medium text-slate-700">
                Waiting hours
                <input name="waitingHours" type="number" min="0" step="0.25" defaultValue="0" className={fieldClass} />
              </label>
            </div>
          </>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-1 text-sm font-medium text-slate-700">
              Starting point
              <input name="shortStartPoint" required defaultValue={initialValues.shortStartPoint} className={fieldClass} />
            </label>
            <label className="grid gap-1 text-sm font-medium text-slate-700">
              Destination
              <input name="shortDestination" required defaultValue={initialValues.shortDestination} className={fieldClass} />
            </label>
            <label className="grid gap-1 text-sm font-medium text-slate-700">
              Estimated distance
              <input name="shortDistance" type="number" min="0" step="0.1" required className={fieldClass} />
            </label>
          </div>
        )}
      </section>

      <section className="grid gap-4 rounded-md border border-slate-200 bg-white p-5">
        <h2 className="text-xl font-bold text-[#0a2647]">Vehicle</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {Object.entries(vehicles).map(([value, vehicle]) => (
            <button
              key={value}
              type="button"
              onClick={() => setVehicleType(value as keyof typeof vehicles)}
              className={`rounded-md border px-4 py-4 text-left transition ${
                vehicleType === value ? "border-[#d4af37] bg-[#fff8eb]" : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <Image
                src={vehicle.imagePath}
                alt={`${vehicle.label} vehicle`}
                width={160}
                height={120}
                className="mb-3 h-24 w-full object-contain"
              />
              <div className="font-bold text-[#0a2647]">{vehicle.label}</div>
              <div className="text-sm text-slate-500">{vehicle.capacity} passengers</div>
              <div className="mt-2 text-sm font-semibold tracking-wide text-[#b8902e]">{vehicle.priceRange}</div>
            </button>
          ))}
        </div>
        <label className="grid gap-1 text-sm font-medium text-slate-700">
          Special requests
          <textarea name="specialRequests" rows={4} className={fieldClass} />
        </label>
      </section>

      {error ? <p className="rounded-md bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p> : null}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-fit items-center gap-2 rounded-md bg-[#d4af37] px-6 py-3 text-sm font-black text-[#0a2647] transition hover:bg-[#c69c2f] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Saving booking..." : "Save booking"}
        <ArrowRight size={16} />
      </button>
    </form>
  );
}
