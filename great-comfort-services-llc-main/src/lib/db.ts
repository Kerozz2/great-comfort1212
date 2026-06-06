import { cache } from "react";
import { neon, neonConfig } from "@neondatabase/serverless";
import { vehicles } from "@/lib/brand";
import { calculateEstimate } from "@/lib/pricing";
import type { BookingInput, ContactRequestInput } from "@/lib/validation";

type SqlClient = ReturnType<typeof neon>;

export type BookingRecord = {
  id: string;
  trip_id: string;
  booking_type: string;
  trip_type: string;
  passenger_first_name: string;
  passenger_last_name: string;
  passenger_phone: string;
  passenger_email: string | null;
  passenger_relation: string | null;
  vehicle_type: string;
  vehicle_label: string;
  passengers: number;
  total_miles: string | null;
  waiting_hours: string | null;
  estimate_cents: number;
  needs_manual_quote: boolean;
  status: string;
  details: Record<string, string | number | null>;
  created_at: string;
};

export type ContactRequestRecord = {
  id: string;
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  reason: string;
  status: string;
  created_at: string;
};

let schemaReady: Promise<void> | null = null;
let neonFetchConfigured = false;

function wait(milliseconds: number) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function getFetchErrorCode(error: unknown) {
  if (!(error instanceof Error)) return undefined;
  const cause = error.cause;
  if (cause && typeof cause === "object" && "code" in cause && typeof cause.code === "string") {
    return cause.code;
  }
  if (cause instanceof AggregateError) {
    const nested = cause.errors.find((item) => item && typeof item === "object" && "code" in item) as { code?: unknown } | undefined;
    return typeof nested?.code === "string" ? nested.code : undefined;
  }
  return undefined;
}

function configureNeonFetch() {
  if (neonFetchConfigured) return;

  const baseFetch = globalThis.fetch.bind(globalThis);
  neonConfig.fetchFunction = async (input: RequestInfo | URL, init?: RequestInit) => {
    const retryableCodes = new Set(["ETIMEDOUT", "ENETUNREACH", "ECONNRESET", "ECONNREFUSED"]);

    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        return await baseFetch(input, init);
      } catch (error) {
        const code = getFetchErrorCode(error);
        if (!code || !retryableCodes.has(code) || attempt === 2) {
          throw error;
        }
        await wait(250 * (attempt + 1));
      }
    }

    return baseFetch(input, init);
  };
  neonFetchConfigured = true;
}

function getSql(): SqlClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured");
  }

  configureNeonFetch();
  return neon(connectionString);
}

export function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

export async function ensureSchema() {
  if (!schemaReady) {
    schemaReady = (async () => {
      const sql = getSql();

      await sql`
        CREATE TABLE IF NOT EXISTS bookings (
          id text PRIMARY KEY,
          trip_id text NOT NULL UNIQUE,
          booking_type text NOT NULL,
          trip_type text NOT NULL,
          passenger_first_name text NOT NULL,
          passenger_last_name text NOT NULL,
          passenger_phone text NOT NULL,
          passenger_email text,
          passenger_relation text,
          vehicle_type text NOT NULL,
          vehicle_label text NOT NULL,
          passengers integer NOT NULL,
          total_miles numeric,
          waiting_hours numeric,
          estimate_cents integer NOT NULL,
          needs_manual_quote boolean NOT NULL DEFAULT false,
          status text NOT NULL DEFAULT 'pending',
          details jsonb NOT NULL DEFAULT '{}'::jsonb,
          created_at timestamptz NOT NULL DEFAULT now()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS contact_requests (
          id text PRIMARY KEY,
          first_name text NOT NULL,
          last_name text NOT NULL,
          phone text NOT NULL,
          email text NOT NULL,
          reason text NOT NULL,
          status text NOT NULL DEFAULT 'new',
          created_at timestamptz NOT NULL DEFAULT now()
        )
      `;
    })().catch((error) => {
      schemaReady = null;
      throw error;
    });
  }

  return schemaReady;
}

export async function createBooking(input: BookingInput) {
  await ensureSchema();

  const sql = getSql();
  const id = crypto.randomUUID();
  const tripId = `GCS-${Date.now().toString().slice(-8)}`;
  const vehicle = vehicles[input.vehicleType];
  const estimate = calculateEstimate({
    bookingType: input.bookingType,
    vehicleType: input.vehicleType,
    totalMiles: input.totalMiles,
    waitingHours: input.waitingHours,
  });
  const details = {
    pickupDate: input.pickupDate,
    pickupTime: input.pickupTime,
    pickupLocation: input.pickupLocation,
    dropoffAddress: input.dropoffAddress,
    returnPickup: input.returnPickup,
    returnDropoff: input.returnDropoff,
    returnDate: input.returnDate,
    returnTime: input.returnTime,
    eventName: input.eventName,
    shortStartPoint: input.shortStartPoint,
    shortDestination: input.shortDestination,
    shortDistance: input.shortDistance,
    pickupLat: input.pickupLat,
    pickupLon: input.pickupLon,
    dropoffLat: input.dropoffLat,
    dropoffLon: input.dropoffLon,
    routeDistanceMeters: input.routeDistanceMeters,
    routeDurationSeconds: input.routeDurationSeconds,
    specialRequests: input.specialRequests,
  };

  const rows = (await sql`
    INSERT INTO bookings (
      id,
      trip_id,
      booking_type,
      trip_type,
      passenger_first_name,
      passenger_last_name,
      passenger_phone,
      passenger_email,
      passenger_relation,
      vehicle_type,
      vehicle_label,
      passengers,
      total_miles,
      waiting_hours,
      estimate_cents,
      needs_manual_quote,
      status,
      details
    )
    VALUES (
      ${id},
      ${tripId},
      ${input.bookingType},
      ${input.tripType},
      ${input.firstName},
      ${input.lastName},
      ${input.phone},
      ${input.email || null},
      ${input.relation || null},
      ${input.vehicleType},
      ${vehicle.label},
      ${input.passengers},
      ${input.totalMiles},
      ${input.waitingHours},
      ${estimate.totalCents},
      ${estimate.needsManualQuote},
      ${estimate.needsManualQuote ? "pending_quote" : "pending_confirmation"},
      ${JSON.stringify(details)}
    )
    RETURNING *
  `) as unknown as BookingRecord[];

  return rows[0] as BookingRecord;
}

export const getBooking = cache(async (id: string) => {
  await ensureSchema();

  const sql = getSql();
  const rows = (await sql`
    SELECT *
    FROM bookings
    WHERE id = ${id}
    LIMIT 1
  `) as unknown as BookingRecord[];

  return rows[0] as BookingRecord | undefined;
});

export async function listBookings(limit = 50) {
  await ensureSchema();

  const sql = getSql();
  const safeLimit = Math.min(Math.max(limit, 1), 100);
  return (await sql`
    SELECT *
    FROM bookings
    ORDER BY created_at DESC
    LIMIT ${safeLimit}
  `) as unknown as BookingRecord[];
}

export async function listContactRequests(limit = 50) {
  await ensureSchema();

  const sql = getSql();
  const safeLimit = Math.min(Math.max(limit, 1), 100);
  return (await sql`
    SELECT *
    FROM contact_requests
    ORDER BY created_at DESC
    LIMIT ${safeLimit}
  `) as unknown as ContactRequestRecord[];
}

export async function updateBookingAdminFields({
  id,
  status,
  quoteCents,
}: {
  id: string;
  status: string;
  quoteCents?: number;
}) {
  await ensureSchema();

  const sql = getSql();
  const rows = quoteCents === undefined
    ? await sql`
        UPDATE bookings
        SET status = ${status}
        WHERE id = ${id}
        RETURNING *
      `
    : await sql`
        UPDATE bookings
        SET status = ${status}, estimate_cents = ${quoteCents}, needs_manual_quote = false
        WHERE id = ${id}
        RETURNING *
      `;

  return (rows as unknown as BookingRecord[])[0];
}

export async function updateContactRequestStatus(id: string, status: string) {
  await ensureSchema();

  const sql = getSql();
  const rows = await sql`
    UPDATE contact_requests
    SET status = ${status}
    WHERE id = ${id}
    RETURNING *
  `;

  return (rows as unknown as ContactRequestRecord[])[0];
}

export async function createContactRequest(input: ContactRequestInput) {
  await ensureSchema();

  const sql = getSql();
  const id = crypto.randomUUID();
  const rows = (await sql`
    INSERT INTO contact_requests (id, first_name, last_name, phone, email, reason)
    VALUES (${id}, ${input.firstName}, ${input.lastName}, ${input.phone}, ${input.email}, ${input.reason})
    RETURNING *
  `) as unknown as Record<string, unknown>[];

  return rows[0];
}
