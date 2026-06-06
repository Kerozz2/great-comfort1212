"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Accessibility,
  ArrowLeft,
  ArrowRight,
  Banknote,
  CalendarRange,
  PartyPopper,
  Repeat,
  Route,
  Ruler,
  Tag,
  User,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { AddressAutocomplete } from "@/components/AddressAutocomplete";
import { DatePickerField } from "@/components/DatePickerField";
import { RideMap } from "@/components/RideMap";
import { RideSchedulePicker } from "@/components/RideSchedulePicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { vehicles, type VehicleType } from "@/lib/brand";
import type { PlaceSuggestion, ResolvedPlaceSuggestion, RouteEstimate } from "@/lib/geo";
import { formatDistance, formatDuration, hasPlaceCoordinates, milesFromMeters, parseCoordinate } from "@/lib/geo";
import { cn } from "@/lib/utils";

export type RideBookingInitialValues = Partial<{
  bookingType: string;
  tripType: string;
  pickupLocation: string;
  dropoffAddress: string;
  pickupDate: string;
  pickupTime: string;
  returnDate: string;
  returnTime: string;
  passengers: string;
  vehicleType: string;
  pickupLat: string;
  pickupLon: string;
  pickupLabel: string;
  dropoffLat: string;
  dropoffLon: string;
  dropoffLabel: string;
}>;

type FlowStage = "search" | "results";
type BookingType = "regular" | "short" | "special";
type TripType = "oneway" | "round";

function validVehicleType(value: string | undefined): VehicleType {
  return value === "suv" || value === "van" ? value : "sedan";
}

function validBookingType(value: string | undefined): BookingType {
  return value === "short" || value === "special" ? value : "regular";
}

function validTripType(value: string | undefined): TripType {
  return value === "round" ? "round" : "oneway";
}

function formatMiles(miles: number) {
  return `${miles >= 10 ? Math.round(miles) : miles.toFixed(1)} mi`;
}

const bookingTypeOptions: Array<{
  type: BookingType;
  label: string;
  description: string;
  icon: LucideIcon;
}> = [
  {
    type: "regular",
    label: "Regular trip",
    description: "Private ride for scheduled pickup and drop-off.",
    icon: Route,
  },
  {
    type: "short",
    label: "Short distance",
    description: "Quick local ride with final price confirmation.",
    icon: Ruler,
  },
  {
    type: "special",
    label: "Special event",
    description: "Events, airports, and group coordination.",
    icon: PartyPopper,
  },
];

const tripTypeOptions: Array<{
  type: TripType;
  label: string;
  description: string;
  icon: LucideIcon;
}> = [
  {
    type: "oneway",
    label: "One way",
    description: "Single pickup and drop-off.",
    icon: ArrowRight,
  },
  {
    type: "round",
    label: "Round trip",
    description: "Return ride needed too.",
    icon: Repeat,
  },
];

function initialPlace(prefix: "pickup" | "dropoff", values: RideBookingInitialValues): PlaceSuggestion | null {
  const lat = parseCoordinate(prefix === "pickup" ? values.pickupLat : values.dropoffLat);
  const lon = parseCoordinate(prefix === "pickup" ? values.pickupLon : values.dropoffLon);
  const fallback = prefix === "pickup" ? values.pickupLocation : values.dropoffAddress;
  const title = (prefix === "pickup" ? values.pickupLabel : values.dropoffLabel) || fallback;

  if (lat === undefined || lon === undefined || !title) return null;

  return {
    id: `${prefix}-initial`,
    title,
    subtitle: title,
    label: title,
    lat,
    lon,
  };
}

async function geocodeFirst(query: string) {
  const response = await fetch(`/api/places/search?q=${encodeURIComponent(query)}&limit=1`);
  const data = await response.json();
  return (data.places?.[0] ?? null) as PlaceSuggestion | null;
}

async function resolvePlaceCoordinates(place: PlaceSuggestion | null) {
  if (!place) return null;
  if (hasPlaceCoordinates(place)) return place;
  if (!place.placeId) return null;

  const response = await fetch(`/api/places/resolve?placeId=${encodeURIComponent(place.placeId)}`);
  const data = await response.json();
  if (!response.ok) return null;

  return hasPlaceCoordinates(data.place) ? (data.place as ResolvedPlaceSuggestion) : null;
}

export function RideBookingFlow({ initialValues = {} }: { initialValues?: RideBookingInitialValues }) {
  const router = useRouter();
  const [stage, setStage] = useState<FlowStage>("search");
  const [bookingType, setBookingType] = useState<BookingType>(() => validBookingType(initialValues.bookingType));
  const [tripType, setTripType] = useState<TripType>(() => validTripType(initialValues.tripType));
  const [pickup, setPickup] = useState(initialValues.pickupLocation ?? initialValues.pickupLabel ?? "");
  const [dropoff, setDropoff] = useState(initialValues.dropoffAddress ?? initialValues.dropoffLabel ?? "");
  const [pickupPlace, setPickupPlace] = useState<PlaceSuggestion | null>(() => initialPlace("pickup", initialValues));
  const [dropoffPlace, setDropoffPlace] = useState<PlaceSuggestion | null>(() => initialPlace("dropoff", initialValues));
  const [date, setDate] = useState(initialValues.pickupDate ?? "");
  const [time, setTime] = useState(initialValues.pickupTime ?? "");
  const [returnDate, setReturnDate] = useState(initialValues.returnDate ?? "");
  const [returnTime, setReturnTime] = useState(initialValues.returnTime ?? "");
  const [passengers, setPassengers] = useState(initialValues.passengers ?? "1");
  const [vehicleType, setVehicleType] = useState<VehicleType>(() => validVehicleType(initialValues.vehicleType));
  const [route, setRoute] = useState<RouteEstimate | null>(null);
  const [routeKey, setRouteKey] = useState("");
  const [loadingRoute, setLoadingRoute] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [passengerInfo, setPassengerInfo] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
  });

  const routeMiles = route ? milesFromMeters(route.distanceMeters) : 20;
  const totalMiles = tripType === "round" ? routeMiles * 2 : routeMiles;
  const rideOptions = useMemo(
    () =>
      (Object.entries(vehicles) as Array<[VehicleType, (typeof vehicles)[VehicleType]]>).map(([type, vehicle]) => {
        return {
          type,
          vehicle,
          description:
            type === "sedan"
              ? "Reliable private ride"
              : type === "suv"
                ? "More room for passengers and bags"
                : "Best for groups and extra luggage",
        };
      }),
    [],
  );
  const selectedRide = rideOptions.find((option) => option.type === vehicleType) ?? rideOptions[0];
  const selectedBookingType = bookingTypeOptions.find((option) => option.type === bookingType) ?? bookingTypeOptions[0];
  const selectedTripType = tripTypeOptions.find((option) => option.type === tripType) ?? tripTypeOptions[0];
  const initialRouteRequested = useRef(false);

  const estimateRouteFromPlaces = useCallback(
    async (resolvedPickup: ResolvedPlaceSuggestion, resolvedDropoff: ResolvedPlaceSuggestion, showResults = false) => {
      const nextRouteKey = `${resolvedPickup.lat},${resolvedPickup.lon}|${resolvedDropoff.lat},${resolvedDropoff.lon}`;

      setError("");
      setLoadingRoute(true);

      try {
        const params = new URLSearchParams({
          pickupLat: String(resolvedPickup.lat),
          pickupLon: String(resolvedPickup.lon),
          dropoffLat: String(resolvedDropoff.lat),
          dropoffLon: String(resolvedDropoff.lon),
        });
        const response = await fetch(`/api/routes/estimate?${params.toString()}`);
        const data = await response.json();

        if (!response.ok) {
          setError(data.error ?? "Could not estimate this route.");
          return false;
        }

        setRoute(data.route);
        setRouteKey(nextRouteKey);
        if (showResults) setStage("results");
        return true;
      } catch {
        setError("Could not estimate this route right now.");
        return false;
      } finally {
        setLoadingRoute(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (!hasPlaceCoordinates(pickupPlace) || !hasPlaceCoordinates(dropoffPlace)) return;

    const nextRouteKey = `${pickupPlace.lat},${pickupPlace.lon}|${dropoffPlace.lat},${dropoffPlace.lon}`;
    if (routeKey === nextRouteKey) return;

    const timer = window.setTimeout(() => {
      initialRouteRequested.current = true;
      void estimateRouteFromPlaces(pickupPlace, dropoffPlace);
    }, initialRouteRequested.current ? 250 : 0);

    return () => window.clearTimeout(timer);
  }, [dropoffPlace, estimateRouteFromPlaces, pickupPlace, routeKey]);

  function handlePickupPlaceSelect(place: PlaceSuggestion | null) {
    setPickupPlace(place);
    if (!place) {
      setRoute(null);
      setRouteKey("");
      if (stage === "results") setStage("search");
    }
  }

  function handleDropoffPlaceSelect(place: PlaceSuggestion | null) {
    setDropoffPlace(place);
    if (!place) {
      setRoute(null);
      setRouteKey("");
      if (stage === "results") setStage("search");
    }
  }

  async function searchRoute() {
    setError("");
    setLoadingRoute(true);

    try {
      const pickupCandidate = pickupPlace ?? (pickup.trim() ? await geocodeFirst(pickup) : null);
      const dropoffCandidate = dropoffPlace ?? (dropoff.trim() ? await geocodeFirst(dropoff) : null);
      const resolvedPickup = await resolvePlaceCoordinates(pickupCandidate);
      const resolvedDropoff = await resolvePlaceCoordinates(dropoffCandidate);

      if (!resolvedPickup || !resolvedDropoff) {
        setError("Choose a pickup and drop-off from the address suggestions first.");
        return;
      }

      handlePickupPlaceSelect(resolvedPickup);
      handleDropoffPlaceSelect(resolvedDropoff);
      setPickup(resolvedPickup.title);
      setDropoff(resolvedDropoff.title);

      const nextRouteKey = `${resolvedPickup.lat},${resolvedPickup.lon}|${resolvedDropoff.lat},${resolvedDropoff.lon}`;
      if (route && routeKey === nextRouteKey) {
        setStage("results");
      } else {
        await estimateRouteFromPlaces(resolvedPickup, resolvedDropoff, true);
      }
    } catch {
      setError("Could not estimate this route right now.");
    } finally {
      setLoadingRoute(false);
    }
  }

  async function reserveRide() {
    setError("");

    if (!hasPlaceCoordinates(pickupPlace) || !hasPlaceCoordinates(dropoffPlace) || !route) {
      setError("Search the route before reserving.");
      return;
    }

    if (!passengerInfo.firstName.trim() || !passengerInfo.lastName.trim() || !passengerInfo.phone.trim()) {
      setError("Add passenger name and phone before reserving.");
      return;
    }

    setSubmitting(true);
    const payload = {
      bookingType,
      tripType,
      vehicleType,
      passengers: Number(passengers),
      firstName: passengerInfo.firstName,
      lastName: passengerInfo.lastName,
      phone: passengerInfo.phone,
      email: passengerInfo.email,
      relation: "Self",
      pickupDate: date,
      pickupTime: time,
      pickupLocation: pickup,
      dropoffAddress: dropoff,
      returnPickup: tripType === "round" ? dropoff : "",
      returnDropoff: tripType === "round" ? pickup : "",
      returnDate: tripType === "round" ? returnDate : "",
      returnTime: tripType === "round" ? returnTime : "",
      eventName: bookingType === "special" ? `${selectedBookingType.label} ride` : "",
      shortStartPoint: bookingType === "short" ? pickup : "",
      shortDestination: bookingType === "short" ? dropoff : "",
      shortDistance: 0,
      totalMiles,
      waitingHours: 0,
      specialRequests: `${selectedBookingType.label} / ${selectedTripType.label}. Selected ${selectedRide.vehicle.label}. Route estimate: ${formatDistance(route.distanceMeters)}, ${formatDuration(route.durationSeconds)}.${tripType === "round" ? " Return ride requested." : ""}`,
      pickupLat: String(pickupPlace.lat),
      pickupLon: String(pickupPlace.lon),
      dropoffLat: String(dropoffPlace.lat),
      dropoffLon: String(dropoffPlace.lon),
      routeDistanceMeters: route.distanceMeters,
      routeDurationSeconds: route.durationSeconds,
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

  const tripDetailsPanel = (
    <div className="border-t border-neutral-200 pt-4">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#fff8eb] text-[#b8860b]">
          <CalendarRange className="size-5" />
        </span>
        <div>
          <h2 className="text-lg font-black text-black">Trip details</h2>
          <p className="text-sm text-neutral-600">Select the ride type before entering passenger info.</p>
        </div>
      </div>

      <div className="grid gap-2">
        {bookingTypeOptions.map((option) => {
          const Icon = option.icon;
          const active = bookingType === option.type;

          return (
            <button
              key={option.type}
              type="button"
              onClick={() => setBookingType(option.type)}
              aria-pressed={active}
              className={cn(
                "flex w-full items-start gap-3 rounded-lg border p-3 text-left transition hover:border-black",
                active ? "border-black bg-neutral-50" : "border-neutral-200 bg-white",
              )}
            >
              <Icon className={cn("mt-0.5 size-5 shrink-0", active ? "text-black" : "text-neutral-500")} />
              <span>
                <span className="block text-sm font-black text-black">{option.label}</span>
                <span className="block text-xs leading-5 text-neutral-600">{option.description}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {tripTypeOptions.map((option) => {
          const Icon = option.icon;
          const active = tripType === option.type;

          return (
            <button
              key={option.type}
              type="button"
              onClick={() => setTripType(option.type)}
              aria-pressed={active}
              className={cn(
                "rounded-lg border p-3 text-left transition hover:border-black",
                active ? "border-black bg-black text-white" : "border-neutral-200 bg-neutral-50 text-black",
              )}
            >
              <span className="flex items-center gap-2 text-sm font-black">
                <Icon className="size-4" />
                {option.label}
              </span>
              <span className={cn("mt-1 block text-xs leading-5", active ? "text-neutral-200" : "text-neutral-600")}>
                {option.description}
              </span>
            </button>
          );
        })}
      </div>

      {tripType === "round" ? (
        <div className="mt-4 rounded-lg bg-neutral-50 p-3">
          <p className="mb-3 text-sm font-black text-black">Return timing</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <DatePickerField value={returnDate} onChange={setReturnDate} placeholder="Return date" />
            <Input
              type="time"
              value={returnTime}
              onChange={(event) => setReturnTime(event.target.value)}
              className="h-10 bg-white text-black"
              aria-label="Return time"
            />
          </div>
        </div>
      ) : null}
    </div>
  );

  const sidebar = (
    <aside className="min-w-0 p-4 lg:p-7">
      <div className="min-w-0 rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-3">
          {stage === "results" ? (
            <button
              type="button"
              onClick={() => setStage("search")}
              className="grid size-10 place-items-center rounded-full bg-neutral-100 text-black transition hover:bg-neutral-200"
              aria-label="Back to search"
            >
              <ArrowLeft className="size-5" />
            </button>
          ) : (
            <h1 className="text-2xl font-black text-black">Get a ride</h1>
          )}
          {stage === "results" ? (
            <button
              type="button"
              onClick={() => {
                setPickup("");
                setDropoff("");
                setPickupPlace(null);
                setDropoffPlace(null);
                setRoute(null);
                setStage("search");
              }}
              className="text-sm font-bold text-black"
            >
              Clear
            </button>
          ) : null}
        </div>

        {stage === "results" ? <h2 className="mb-4 text-2xl font-black text-black">Get a ride</h2> : null}

        <div className="grid min-w-0 gap-3">
          <AddressAutocomplete
            id="book-pickup"
            label="Pickup location"
            placeholder="Pickup location"
            value={pickup}
            onValueChange={setPickup}
            onPlaceSelect={handlePickupPlaceSelect}
            variant="pickup"
            compact
          />
          <AddressAutocomplete
            id="book-dropoff"
            label="Drop-off location"
            placeholder="Drop-off location"
            value={dropoff}
            onValueChange={setDropoff}
            onPlaceSelect={handleDropoffPlaceSelect}
            variant="dropoff"
            compact
          />
          <RideSchedulePicker compact date={date} time={time} onDateChange={setDate} onTimeChange={setTime} />
          <div className="w-fit max-w-full">
            <Select value={passengers} onValueChange={setPassengers}>
              <SelectTrigger className="h-10 max-w-full rounded-full border-0 bg-[#f2f2f2] px-4 text-base font-bold text-black">
                <User className="mr-2 size-4" />
                <SelectValue placeholder="For me" />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 10 }, (_, index) => String(index + 1)).map((count) => (
                  <SelectItem key={count} value={count}>
                    {count === "1" ? "For me" : `${count} passengers`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {tripDetailsPanel}
          {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
          {stage === "search" ? (
            <Button
              type="button"
              onClick={searchRoute}
              disabled={loadingRoute || !pickup.trim() || !dropoff.trim()}
              className="mt-2 h-12 rounded-lg bg-black text-base font-bold text-white hover:bg-neutral-800 disabled:opacity-40"
            >
              {loadingRoute ? "Checking route..." : "Search"}
            </Button>
          ) : null}
        </div>
      </div>

    </aside>
  );

  return (
    <main className="bg-white">
      <div
        className={cn(
          "mx-auto grid min-h-[calc(100vh-73px)] w-full max-w-[1500px]",
          stage === "results"
            ? "lg:grid-cols-[360px_minmax(500px,700px)_minmax(360px,480px)] lg:justify-center"
            : "lg:grid-cols-[380px_minmax(520px,720px)] lg:justify-center",
        )}
      >
        {sidebar}

        {stage === "search" ? (
          <section className="p-4 lg:py-7 lg:pl-0 lg:pr-5">
            <div className="h-[min(58vh,540px)] min-h-[420px] overflow-hidden rounded-xl">
              <RideMap pickup={pickupPlace} dropoff={dropoffPlace} route={route} />
            </div>
          </section>
        ) : (
          <>
            <section className="p-4 lg:px-4 lg:py-7">
              <div className="mb-7">
                <h1 className="text-4xl font-black text-black">Choose a ride</h1>
                <div className="mt-2 flex items-center gap-2 text-base font-semibold text-black">
                  <Tag className="size-5 fill-emerald-600 text-emerald-600" />
                  Route estimate applied
                </div>
                {route ? (
                  <p className="mt-2 text-sm text-neutral-600">
                    {tripType === "round"
                      ? `${formatDistance(route.distanceMeters)} each way, ${formatMiles(totalMiles)} estimated round trip.`
                      : `${formatDistance(route.distanceMeters)} driving distance, about ${formatDuration(route.durationSeconds)}.`}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-4">
                {rideOptions.map((option) => (
                  <button
                    key={option.type}
                    type="button"
                    aria-pressed={vehicleType === option.type}
                    onClick={() => setVehicleType(option.type)}
                    className={cn(
                      "grid grid-cols-[92px_1fr_auto] items-center gap-4 rounded-xl border bg-white p-5 text-left transition hover:border-black",
                      vehicleType === option.type ? "border-2 border-black" : "border-neutral-200",
                    )}
                  >
                    <div className="flex h-20 items-center justify-center">
                      <Image
                        src={option.vehicle.imagePath}
                        alt={`${option.vehicle.label} vehicle option`}
                        width={116}
                        height={116}
                        className="h-20 w-24 object-contain"
                      />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-2xl font-black text-black">{option.vehicle.label}</h2>
                        <span className="inline-flex items-center gap-1 text-sm font-bold text-black">
                          <UsersRound className="size-4" />
                          {option.vehicle.capacity}
                        </span>
                      </div>
                      <p className="mt-1 text-base text-neutral-600">{option.description}</p>
                      {option.type === "sedan" ? (
                        <span className="mt-2 inline-flex rounded bg-[#276ef1] px-2 py-0.5 text-xs font-bold text-white">Recommended</span>
                      ) : null}
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-black tracking-wide text-black">{option.vehicle.priceRange}</div>
                      <div className="text-sm text-neutral-500">price range</div>
                    </div>
                  </button>
                ))}

                <div
                  aria-disabled="true"
                  className="grid grid-cols-[92px_1fr_auto] items-center gap-4 rounded-xl border border-dashed border-[#d4af37] bg-[#fff8eb] p-5 text-left opacity-90"
                >
                  <div className="flex h-20 items-center justify-center">
                    <span className="grid size-16 place-items-center rounded-full bg-white text-[#0a2647]">
                      <Accessibility className="size-8" />
                    </span>
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-2xl font-black text-black">Handicap accessible</h2>
                      <span className="inline-flex rounded-full bg-[#d4af37] px-3 py-1 text-xs font-black text-[#0a2647]">
                        Coming soon
                      </span>
                    </div>
                    <p className="mt-1 text-base text-neutral-700">
                      Wheelchair-accessible vehicle requests are being prepared for this booking flow.
                    </p>
                  </div>
                  <div className="text-right text-sm font-black text-[#0a2647]">Not bookable yet</div>
                </div>
              </div>

              <div className="mt-7 rounded-xl border border-neutral-200 bg-white p-5">
                <h2 className="text-xl font-black text-black">Passenger information</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <Input
                    value={passengerInfo.firstName}
                    onChange={(event) => setPassengerInfo((current) => ({ ...current, firstName: event.target.value }))}
                    placeholder="First name"
                    className="h-11 bg-neutral-100"
                  />
                  <Input
                    value={passengerInfo.lastName}
                    onChange={(event) => setPassengerInfo((current) => ({ ...current, lastName: event.target.value }))}
                    placeholder="Last name"
                    className="h-11 bg-neutral-100"
                  />
                  <Input
                    value={passengerInfo.phone}
                    onChange={(event) => setPassengerInfo((current) => ({ ...current, phone: event.target.value }))}
                    placeholder="Phone"
                    className="h-11 bg-neutral-100"
                  />
                  <Input
                    type="email"
                    value={passengerInfo.email}
                    onChange={(event) => setPassengerInfo((current) => ({ ...current, email: event.target.value }))}
                    placeholder="Email"
                    className="h-11 bg-neutral-100"
                  />
                </div>
              </div>

              <div className="mt-7 rounded-xl border border-neutral-200 bg-white p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex w-fit items-center gap-3 rounded-lg bg-neutral-100 px-4 py-3 text-base font-bold text-black">
                    <Banknote className="size-5 text-emerald-700" />
                    Cash
                  </div>
                  <Button
                    type="button"
                    onClick={reserveRide}
                    disabled={submitting}
                    className="h-12 rounded-lg bg-black px-16 text-base font-bold text-white hover:bg-neutral-800 disabled:opacity-50"
                  >
                    {submitting ? "Saving..." : "Reserve ride"}
                  </Button>
                </div>
              </div>
            </section>

            <section className="p-4 lg:sticky lg:top-24 lg:h-[calc(100vh-150px)] lg:max-h-[620px] lg:py-7 lg:pl-0 lg:pr-5">
              <div className="h-[min(58vh,560px)] min-h-[420px] overflow-hidden rounded-xl lg:h-full">
                <RideMap pickup={pickupPlace} dropoff={dropoffPlace} route={route} />
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
