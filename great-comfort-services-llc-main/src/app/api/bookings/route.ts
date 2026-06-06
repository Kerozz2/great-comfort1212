import { NextResponse } from "next/server";
import { createBooking, isDatabaseConfigured } from "@/lib/db";
import { bookingSchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "DATABASE_URL is missing. Add a Postgres connection string before saving bookings." },
      { status: 503 },
    );
  }

  const payload = await request.json();
  const parsed = bookingSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid booking data." }, { status: 400 });
  }

  try {
    const booking = await createBooking(parsed.data);
    return NextResponse.json({ booking });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Could not save booking." }, { status: 500 });
  }
}
