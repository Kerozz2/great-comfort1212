"use client";

import { useEffect, useRef, useState } from "react";
import { LocateFixed, MapPin, Navigation, Search } from "lucide-react";
import type { PlaceSuggestion } from "@/lib/geo";
import { hasPlaceCoordinates } from "@/lib/geo";
import { cn } from "@/lib/utils";

type AddressAutocompleteProps = {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  variant?: "pickup" | "dropoff";
  compact?: boolean;
  onValueChange: (value: string) => void;
  onPlaceSelect: (place: PlaceSuggestion | null) => void;
};

export function AddressAutocomplete({
  id,
  label,
  placeholder,
  value,
  variant = "pickup",
  compact = false,
  onValueChange,
  onPlaceSelect,
}: AddressAutocompleteProps) {
  const [places, setPlaces] = useState<PlaceSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [resolvingId, setResolvingId] = useState("");
  const [lookupError, setLookupError] = useState("");
  const wrapperRef = useRef<HTMLDivElement>(null);
  const sessionTokenRef = useRef("");

  function sessionToken() {
    if (!sessionTokenRef.current) {
      sessionTokenRef.current =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }

    return sessionTokenRef.current;
  }

  function openSuggestions() {
    window.dispatchEvent(new CustomEvent("gcs-address-autocomplete-open", { detail: id }));
    setOpen(true);
  }

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleAutocompleteOpen = (event: Event) => {
      if ((event as CustomEvent<string>).detail !== id) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("gcs-address-autocomplete-open", handleAutocompleteOpen);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("gcs-address-autocomplete-open", handleAutocompleteOpen);
    };
  }, [id]);

  useEffect(() => {
    const query = value.trim();
    if (query.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setLookupError("");
      try {
        const params = new URLSearchParams({
          q: query,
          limit: "6",
          sessionToken: sessionToken(),
        });
        const response = await fetch(`/api/places/search?${params.toString()}`, {
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok) {
          setPlaces([]);
          setLookupError(data.error ?? "Address search is temporarily unavailable.");
        } else {
          setPlaces(data.places ?? []);
        }
      } catch {
        if (!controller.signal.aborted) setPlaces([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [value]);

  async function resolvePlace(place: PlaceSuggestion) {
    if (hasPlaceCoordinates(place)) return place;
    if (!place.placeId) return null;

    const params = new URLSearchParams({
      placeId: place.placeId,
      sessionToken: sessionToken(),
    });
    const response = await fetch(`/api/places/resolve?${params.toString()}`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error ?? "Could not load that address.");
    }

    return (data.place ?? null) as PlaceSuggestion | null;
  }

  async function choosePlace(place: PlaceSuggestion) {
    setLookupError("");
    setResolvingId(place.id);

    try {
      const resolvedPlace = await resolvePlace(place);
      if (!hasPlaceCoordinates(resolvedPlace)) {
        setLookupError("Could not load that address. Try another suggestion.");
        return;
      }

      onValueChange(resolvedPlace.title);
      onPlaceSelect(resolvedPlace);
      setOpen(false);
      sessionTokenRef.current = "";
    } catch (error) {
      setLookupError(error instanceof Error ? error.message : "Could not load that address.");
    } finally {
      setResolvingId("");
    }
  }

  function requestCurrentLocation() {
    if (!navigator.geolocation) return;

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const place: PlaceSuggestion = {
          id: "browser-location",
          title: "Current location",
          subtitle: "Browser location",
          label: "Current location",
          lat: position.coords.latitude,
          lon: position.coords.longitude,
          category: "location",
        };
        void choosePlace(place);
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }

  const Icon = variant === "pickup" ? MapPin : Navigation;

  return (
    <div ref={wrapperRef} className="relative min-w-0">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div
        className={cn(
          "group flex min-h-12 w-full min-w-0 items-center gap-3 rounded-lg bg-[#f2f2f2] px-4 transition focus-within:bg-white focus-within:ring-2 focus-within:ring-black",
          compact ? "min-h-11" : "min-h-14",
        )}
      >
        <Icon className={cn("size-4 shrink-0", variant === "pickup" ? "text-black" : "text-[#d72718]")} />
        <input
          id={id}
          value={value}
          onChange={(event) => {
            const nextValue = event.target.value;
            onValueChange(nextValue);
            onPlaceSelect(null);
            if (nextValue.trim().length < 2) {
              setPlaces([]);
              setLoading(false);
            }
            openSuggestions();
            setLookupError("");
          }}
          onFocus={openSuggestions}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent text-base font-medium text-black outline-none placeholder:text-neutral-500"
        />
        {variant === "pickup" ? (
          <button
            type="button"
            onClick={requestCurrentLocation}
            className="grid size-8 shrink-0 place-items-center rounded-full text-black transition hover:bg-white"
            aria-label="Use current location"
          >
            <LocateFixed className={cn("size-4", locating && "animate-pulse")} />
          </button>
        ) : null}
      </div>

      {open ? (
        <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-50 max-h-96 overflow-y-auto rounded-b-lg border border-neutral-200 bg-white py-2 shadow-2xl">
          {variant === "pickup" ? (
            <button
              type="button"
              onClick={requestCurrentLocation}
              className="flex w-full items-center gap-4 px-4 py-3 text-left transition hover:bg-neutral-100"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-black text-white">
                <LocateFixed className="size-4" />
              </span>
              <span>
                <span className="block text-base font-bold text-black">Allow location access</span>
                <span className="block text-sm text-neutral-600">It provides your pickup address</span>
              </span>
            </button>
          ) : null}

          <div className="flex items-center gap-4 border-b border-neutral-100 px-4 py-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-black text-white">
              <Search className="size-4" />
            </span>
            <span className="text-base font-bold text-black">Search in a different city</span>
          </div>

          {loading ? (
            <div className="px-4 py-4 text-sm font-medium text-neutral-500">Searching addresses...</div>
          ) : null}

          {lookupError ? (
            <div className="px-4 py-4 text-sm font-semibold text-red-700">{lookupError}</div>
          ) : null}

          {!loading && !lookupError && value.trim().length >= 2 && places.length === 0 ? (
            <div className="px-4 py-4 text-sm font-medium text-neutral-500">No address suggestions found.</div>
          ) : null}

          {places.map((place) => (
            <button
              key={place.id}
              type="button"
              onClick={() => void choosePlace(place)}
              className="flex w-full items-start gap-4 border-b border-neutral-100 px-4 py-3 text-left transition last:border-b-0 hover:bg-neutral-100"
            >
              <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-neutral-100 text-black">
                <MapPin className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-base font-bold text-black">
                  {resolvingId === place.id ? "Loading address..." : place.title}
                </span>
                <span className="line-clamp-2 text-sm text-neutral-700">{place.subtitle}</span>
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
