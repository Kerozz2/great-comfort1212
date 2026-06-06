import { NextResponse } from "next/server";
import type { PlaceSuggestion } from "@/lib/geo";

type GoogleAutocompleteSuggestion = {
  placePrediction?: {
    place?: string;
    placeId?: string;
    types?: string[];
    text?: {
      text?: string;
    };
    structuredFormat?: {
      mainText?: {
        text?: string;
      };
      secondaryText?: {
        text?: string;
      };
    };
  };
};

function googleMapsServerKey() {
  return process.env.GOOGLE_MAPS_SERVER_KEY ?? process.env.NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY;
}

function toSuggestion(suggestion: GoogleAutocompleteSuggestion): PlaceSuggestion | null {
  const prediction = suggestion.placePrediction;
  if (!prediction) return null;

  const placeId = prediction.place ?? (prediction.placeId ? `places/${prediction.placeId}` : undefined);
  const label = prediction.text?.text;
  const title = prediction.structuredFormat?.mainText?.text ?? label?.split(",")[0] ?? "Address";
  const subtitle = prediction.structuredFormat?.secondaryText?.text ?? label ?? "";

  if (!placeId || !label) return null;
  return {
    id: placeId,
    placeId,
    title,
    subtitle,
    label,
    category: prediction.types?.[0],
  };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim();
  const limit = Math.min(Math.max(Number(searchParams.get("limit") ?? 6), 1), 8);

  if (!query || query.length < 2) {
    return NextResponse.json({ places: [] });
  }

  const apiKey = googleMapsServerKey();
  if (!apiKey) {
    return NextResponse.json({ error: "Google Maps API key is not configured." }, { status: 503 });
  }

  const sessionToken = searchParams.get("sessionToken")?.trim();
  const response = await fetch("https://places.googleapis.com/v1/places:autocomplete", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask":
        "suggestions.placePrediction.place,suggestions.placePrediction.placeId,suggestions.placePrediction.text.text,suggestions.placePrediction.structuredFormat.mainText.text,suggestions.placePrediction.structuredFormat.secondaryText.text,suggestions.placePrediction.types",
    },
    body: JSON.stringify({
      input: query,
      includedRegionCodes: ["us"],
      languageCode: "en",
      ...(sessionToken ? { sessionToken } : {}),
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    return NextResponse.json({ error: "Address search is temporarily unavailable." }, { status: 502 });
  }

  const data = (await response.json()) as { suggestions?: GoogleAutocompleteSuggestion[] };
  const places = (data.suggestions ?? [])
    .map(toSuggestion)
    .filter((place): place is PlaceSuggestion => Boolean(place))
    .slice(0, limit);

  return NextResponse.json({ places });
}
