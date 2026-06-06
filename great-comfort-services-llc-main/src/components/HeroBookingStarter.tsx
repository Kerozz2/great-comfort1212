"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin } from "lucide-react";
import { AddressAutocomplete } from "@/components/AddressAutocomplete";
import { RideSchedulePicker } from "@/components/RideSchedulePicker";
import { Button } from "@/components/ui/button";
import type { PlaceSuggestion } from "@/lib/geo";
import { hasPlaceCoordinates } from "@/lib/geo";
import { cn } from "@/lib/utils";

export function HeroBookingStarter({ compact = false, className }: { compact?: boolean; className?: string }) {
  const router = useRouter();
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [pickupPlace, setPickupPlace] = useState<PlaceSuggestion | null>(null);
  const [dropoffPlace, setDropoffPlace] = useState<PlaceSuggestion | null>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [country, setCountry] = useState("United States");

  function appendPlace(params: URLSearchParams, prefix: "pickup" | "dropoff", place: PlaceSuggestion | null) {
    if (!hasPlaceCoordinates(place)) return;
    params.set(`${prefix}Lat`, String(place.lat));
    params.set(`${prefix}Lon`, String(place.lon));
    params.set(`${prefix}Label`, place.title);
  }

  function seePrices(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const params = new URLSearchParams({
      bookingType: "regular",
      vehicleType: "sedan",
      passengers: "1",
    });

    if (pickup) params.set("pickupLocation", pickup);
    if (dropoff) params.set("dropoffAddress", dropoff);
    if (date) params.set("pickupDate", date);
    if (time) params.set("pickupTime", time);
    appendPlace(params, "pickup", pickupPlace);
    appendPlace(params, "dropoff", dropoffPlace);

    router.push(`/book?${params.toString()}`);
  }

  useEffect(() => {
    let active = true;

    fetch("/api/location/country")
      .then((response) => response.json())
      .then((data) => {
        if (active && data.country) setCountry(data.country);
      })
      .catch(() => {
        if (active) setCountry("United States");
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className={cn("max-w-xl", className)}>
      {!compact ? (
        <>
          <div className="mb-5 flex items-center gap-2 text-base font-bold text-black">
            <MapPin className="size-4 fill-black" />
            {country}
          </div>

          <h1 className="text-5xl font-black leading-[1.04] tracking-normal text-black md:text-6xl">
            Go anywhere with Great Comfort
          </h1>
        </>
      ) : null}

      <form onSubmit={seePrices} className={cn("grid max-w-[430px] gap-4", compact ? "mt-0" : "mt-7")}>
        <div className="w-fit">
          <RideSchedulePicker date={date} time={time} onDateChange={setDate} onTimeChange={setTime} />
        </div>

        <div className="relative grid gap-3">
          <div className="absolute left-[25px] top-12 z-0 h-[56px] w-px bg-black" />
          <AddressAutocomplete
            id="hero-pickup"
            label="Pickup location"
            placeholder="Pickup location"
            value={pickup}
            onValueChange={setPickup}
            onPlaceSelect={setPickupPlace}
            variant="pickup"
          />
          <AddressAutocomplete
            id="hero-dropoff"
            label="Drop-off location"
            placeholder="Drop-off location"
            value={dropoff}
            onValueChange={setDropoff}
            onPlaceSelect={setDropoffPlace}
            variant="dropoff"
          />
        </div>

        <div>
          <Button
            type="submit"
            className="h-12 w-full rounded-lg bg-black px-7 text-base font-bold text-white hover:bg-neutral-800"
          >
            Book now
          </Button>
        </div>
      </form>
    </div>
  );
}
