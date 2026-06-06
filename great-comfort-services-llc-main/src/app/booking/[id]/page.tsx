import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { vehicles, type VehicleType } from "@/lib/brand";
import { getBooking, isDatabaseConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";

function label(value: string | number | null | undefined) {
  return value === null || value === undefined || value === "" ? "Not provided" : String(value);
}

function vehiclePriceRange(vehicleType: string) {
  return vehicleType in vehicles ? vehicles[vehicleType as VehicleType].priceRange : "Price pending";
}

export default async function BookingConfirmationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  if (!isDatabaseConfigured()) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-12">
        <div className="rounded-md border border-amber-200 bg-amber-50 p-5 text-amber-900">
          <div className="flex items-center gap-2 font-bold">
            <AlertCircle size={18} />
            Database is not configured yet
          </div>
          <p className="mt-2 text-sm">Add DATABASE_URL from Neon, Supabase, or Vercel Postgres to enable hosted booking storage.</p>
        </div>
      </main>
    );
  }

  const booking = await getBooking(id);
  if (!booking) notFound();

  const details = booking.details ?? {};

  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <div className="rounded-md border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
        <div className="flex items-center gap-2 text-lg font-black">
          <CheckCircle2 size={22} />
          Booking saved
        </div>
        <p className="mt-2 text-sm">Trip ID: {booking.trip_id}</p>
      </div>

      <section className="mt-8 grid gap-5 rounded-md border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h1 className="text-3xl font-black text-[#0a2647]">
              {booking.passenger_first_name} {booking.passenger_last_name}
            </h1>
            <p className="mt-1 text-slate-600">{booking.passenger_phone}</p>
          </div>
          <div className="rounded-md bg-[#fff8eb] px-4 py-3 text-right">
            <div className="text-xs font-bold uppercase tracking-wide text-[#b8902e]">Price range</div>
            <div className="text-2xl font-black tracking-wide text-[#0a2647]">{vehiclePriceRange(booking.vehicle_type)}</div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Info label="Booking type" value={booking.booking_type} />
          <Info label="Trip type" value={booking.trip_type} />
          <Info label="Vehicle" value={`${booking.vehicle_label} (${booking.passengers} passenger${booking.passengers === 1 ? "" : "s"})`} />
          <Info label="Status" value={booking.status} />
          <Info label="Pickup" value={label(details.pickupLocation)} />
          <Info label="Drop-off" value={label(details.dropoffAddress || details.shortDestination)} />
          <Info label="Pickup date/time" value={`${label(details.pickupDate)} ${label(details.pickupTime)}`} />
          <Info label="Return date/time" value={`${label(details.returnDate)} ${label(details.returnTime)}`} />
          <Info label="Return pickup" value={label(details.returnPickup)} />
          <Info label="Return drop-off" value={label(details.returnDropoff)} />
          <Info label="Special requests" value={label(details.specialRequests)} />
        </div>
      </section>

      <Link href="/book" className="mt-6 inline-flex rounded-md bg-[#0a2647] px-5 py-3 text-sm font-bold text-white hover:bg-[#133a62]">
        Create another booking
      </Link>
    </main>
  );
}

function Info({ label: itemLabel, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-slate-100 bg-slate-50 p-4">
      <div className="text-xs font-bold uppercase tracking-wide text-slate-500">{itemLabel}</div>
      <div className="mt-1 text-sm font-semibold text-slate-900">{value}</div>
    </div>
  );
}
