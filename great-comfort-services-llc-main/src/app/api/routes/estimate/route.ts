import { NextResponse } from "next/server";
import { decode } from "@googlemaps/polyline-codec";
import type { RouteEstimate } from "@/lib/geo";

function coordinate(searchParams: URLSearchParams, key: string) {
  const value = Number(searchParams.get(key));
  return Number.isFinite(value) ? value : undefined;
}

function googleMapsServerKey() {
  return process.env.GOOGLE_MAPS_SERVER_KEY ?? process.env.NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY;
}

function secondsFromDuration(duration: string | undefined) {
  if (!duration) return 0;
  const seconds = Number.parseFloat(duration.replace(/s$/, ""));
  return Number.isFinite(seconds) ? seconds : 0;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const pickupLat = coordinate(searchParams, "pickupLat");
  const pickupLon = coordinate(searchParams, "pickupLon");
  const dropoffLat = coordinate(searchParams, "dropoffLat");
  const dropoffLon = coordinate(searchParams, "dropoffLon");

  if (
    pickupLat === undefined ||
    pickupLon === undefined ||
    dropoffLat === undefined ||
    dropoffLon === undefined
  ) {
    return NextResponse.json({ error: "Pickup and drop-off coordinates are required." }, { status: 400 });
  }

  const apiKey = googleMapsServerKey();
  if (!apiKey) {
    return NextResponse.json({ error: "Google Maps API key is not configured." }, { status: 503 });
  }

  const response = await fetch("https://routes.googleapis.com/directions/v2:computeRoutes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": "routes.distanceMeters,routes.duration,routes.polyline.encodedPolyline",
    },
    body: JSON.stringify({
      origin: {
        location: {
          latLng: {
            latitude: pickupLat,
            longitude: pickupLon,
          },
        },
      },
      destination: {
        location: {
          latLng: {
            latitude: dropoffLat,
            longitude: dropoffLon,
          },
        },
      },
      travelMode: "DRIVE",
      routingPreference: "TRAFFIC_AWARE",
      units: "IMPERIAL",
      polylineQuality: "HIGH_QUALITY",
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    return NextResponse.json({ error: "Route estimate is temporarily unavailable." }, { status: 502 });
  }

  const data = (await response.json()) as {
    routes?: Array<{
      distanceMeters?: number;
      duration?: string;
      polyline?: {
        encodedPolyline?: string;
      };
    }>;
  };
  const route = data.routes?.[0];
  const encodedPolyline = route?.polyline?.encodedPolyline;

  if (!route || !encodedPolyline || !route.distanceMeters) {
    return NextResponse.json({ error: "No driving route found for those addresses." }, { status: 404 });
  }

  const estimate: RouteEstimate = {
    distanceMeters: route.distanceMeters,
    durationSeconds: secondsFromDuration(route.duration),
    geometry: decode(encodedPolyline).map(([lat, lon]) => [lat, lon] as [number, number]),
  };

  return NextResponse.json({ route: estimate });
}
