import { NextResponse } from "next/server";
import type { PlaceSuggestion } from "@/lib/geo";

type GooglePlaceDetails = {
  id?: string;
  formattedAddress?: string;
  location?: {
    latitude?: number;
    longitude?: number;
  };
};

function googleMapsServerKey() {
  return process.env.GOOGLE_MAPS_SERVER_KEY ?? process.env.NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY;
}

function normalizedPlaceName(placeId: string) {
  const trimmed = placeId.trim();
  if (!/^(places\/)?[A-Za-z0-9_-]+$/.test(trimmed)) return null;
  return trimmed.startsWith("places/") ? trimmed : `places/${trimmed}`;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const placeId = searchParams.get("placeId");

  if (!placeId) {
    return NextResponse.json({ error: "Place id is required." }, { status: 400 });
  }

  const placeName = normalizedPlaceName(placeId);
  if (!placeName) {
    return NextResponse.json({ error: "Place id is invalid." }, { status: 400 });
  }

  const apiKey = googleMapsServerKey();
  if (!apiKey) {
    return NextResponse.json({ error: "Google Maps API key is not configured." }, { status: 503 });
  }

  const url = new URL(`https://places.googleapis.com/v1/${placeName}`);
  url.searchParams.set("languageCode", "en");
  const sessionToken = searchParams.get("sessionToken")?.trim();
  if (sessionToken) url.searchParams.set("sessionToken", sessionToken);

  const response = await fetch(url, {
    headers: {
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": "id,formattedAddress,location",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    return NextResponse.json({ error: "Could not resolve that address." }, { status: 502 });
  }

  const data = (await response.json()) as GooglePlaceDetails;
  const lat = data.location?.latitude;
  const lon = data.location?.longitude;

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return NextResponse.json({ error: "No coordinates found for that address." }, { status: 404 });
  }

  const label = data.formattedAddress ?? "Selected address";
  const place: PlaceSuggestion = {
    id: data.id ? `places/${data.id}` : placeName,
    placeId: data.id ? `places/${data.id}` : placeName,
    title: label.split(",")[0] ?? "Selected address",
    subtitle: label,
    label,
    lat,
    lon,
  };

  return NextResponse.json({ place });
}
