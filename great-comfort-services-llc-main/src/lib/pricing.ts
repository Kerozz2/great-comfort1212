import { vehicles, type VehicleType } from "@/lib/brand";

export type BookingType = "regular" | "short" | "special";

export function money(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

export function calculateEstimate({
  bookingType,
  vehicleType,
  totalMiles,
  waitingHours,
}: {
  bookingType: BookingType;
  vehicleType: VehicleType;
  totalMiles: number;
  waitingHours: number;
}) {
  if (bookingType === "short") {
    return {
      basePriceCents: 0,
      extraMilesCents: 0,
      extraWaitingCents: 0,
      totalCents: 0,
      needsManualQuote: true,
    };
  }

  const basePriceCents = vehicles[vehicleType].basePriceCents;
  const extraMiles = Math.max(0, totalMiles - 20);
  const extraMilesCents = Math.round(extraMiles * 250);
  const extraWaitingMinutes = Math.max(0, waitingHours * 60 - 30);
  const extraWaitingCents = Math.ceil(extraWaitingMinutes / 30) * 1500;

  return {
    basePriceCents,
    extraMilesCents,
    extraWaitingCents,
    totalCents: basePriceCents + extraMilesCents + extraWaitingCents,
    needsManualQuote: false,
  };
}
