import { RideBookingFlow } from "@/components/RideBookingFlow";

type BookPageSearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function BookPage({ searchParams }: { searchParams: BookPageSearchParams }) {
  const params = await searchParams;
  const bookingType = firstParam(params.bookingType);
  const tripType = firstParam(params.tripType);
  const pickupLocation = firstParam(params.pickupLocation);
  const dropoffAddress = firstParam(params.dropoffAddress);
  const pickupDate = firstParam(params.pickupDate);
  const pickupTime = firstParam(params.pickupTime);
  const returnDate = firstParam(params.returnDate);
  const returnTime = firstParam(params.returnTime);
  const passengers = firstParam(params.passengers);
  const vehicleType = firstParam(params.vehicleType);
  const pickupLat = firstParam(params.pickupLat);
  const pickupLon = firstParam(params.pickupLon);
  const pickupLabel = firstParam(params.pickupLabel);
  const dropoffLat = firstParam(params.dropoffLat);
  const dropoffLon = firstParam(params.dropoffLon);
  const dropoffLabel = firstParam(params.dropoffLabel);

  return (
    <RideBookingFlow
      initialValues={{
        bookingType,
        tripType,
        pickupLocation,
        dropoffAddress,
        pickupDate,
        pickupTime,
        returnDate,
        returnTime,
        passengers,
        vehicleType,
        pickupLat,
        pickupLon,
        pickupLabel,
        dropoffLat,
        dropoffLon,
        dropoffLabel,
      }}
    />
  );
}
