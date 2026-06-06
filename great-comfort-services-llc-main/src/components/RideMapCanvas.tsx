"use client";

import { useEffect, useRef, useState } from "react";
import { importLibrary, setOptions } from "@googlemaps/js-api-loader";
import type { PlaceSuggestion, RouteEstimate } from "@/lib/geo";
import { hasPlaceCoordinates } from "@/lib/geo";

type RideMapCanvasProps = {
  pickup: PlaceSuggestion | null;
  dropoff: PlaceSuggestion | null;
  route: RouteEstimate | null;
};

const dallasCenter = { lat: 32.7767, lng: -96.797 };
let googleMapsPromise: Promise<typeof google> | null = null;

const rideMapStyles: google.maps.MapTypeStyle[] = [
  {
    featureType: "road",
    elementType: "labels.icon",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "transit",
    stylers: [{ visibility: "off" }],
  },
];

function loadGoogleMaps(apiKey: string) {
  if (!googleMapsPromise) {
    setOptions({ key: apiKey, v: "weekly" });
    googleMapsPromise = Promise.all([importLibrary("maps"), importLibrary("core")]).then(() => google);
  }

  return googleMapsPromise;
}

function markerIcon(googleMaps: typeof google, kind: "pickup" | "dropoff") {
  return {
    path: kind === "pickup" ? googleMaps.maps.SymbolPath.CIRCLE : "M -5 -5 L 5 -5 L 5 5 L -5 5 Z",
    scale: kind === "pickup" ? 7 : 1.45,
    fillColor: "#111827",
    fillOpacity: 1,
    strokeColor: "#ffffff",
    strokeWeight: 3,
  };
}

function tripPoints(pickup: PlaceSuggestion | null, dropoff: PlaceSuggestion | null, route: RouteEstimate | null) {
  const points: google.maps.LatLngLiteral[] = [];

  if (hasPlaceCoordinates(pickup)) points.push({ lat: pickup.lat, lng: pickup.lon });
  if (hasPlaceCoordinates(dropoff)) points.push({ lat: dropoff.lat, lng: dropoff.lon });
  if (route?.geometry.length) {
    route.geometry.forEach(([lat, lon]) => points.push({ lat, lng: lon }));
  }

  return points;
}

function fitTripBounds(
  googleMaps: typeof google,
  map: google.maps.Map,
  pickup: PlaceSuggestion | null,
  dropoff: PlaceSuggestion | null,
  route: RouteEstimate | null,
) {
  const points = tripPoints(pickup, dropoff, route);

  if (points.length === 0) {
    map.setCenter(dallasCenter);
    map.setZoom(10);
    return;
  }

  if (points.length === 1) {
    map.setCenter(points[0]);
    map.setZoom(14);
    return;
  }

  const bounds = new googleMaps.maps.LatLngBounds();
  points.forEach((point) => bounds.extend(point));
  map.fitBounds(bounds, 72);
}

export function RideMapCanvas({ pickup, dropoff, route }: RideMapCanvasProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY;
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const pickupMarkerRef = useRef<google.maps.Marker | null>(null);
  const dropoffMarkerRef = useRef<google.maps.Marker | null>(null);
  const routeLineRef = useRef<google.maps.Polyline | null>(null);
  const googleMapsRef = useRef<typeof google | null>(null);
  const [loadError, setLoadError] = useState("");
  const [mapReady, setMapReady] = useState(0);

  useEffect(() => {
    if (!containerRef.current || mapRef.current || !apiKey) return;

    let active = true;

    loadGoogleMaps(apiKey)
      .then((googleMaps) => {
        if (!active || !containerRef.current) return;

        googleMapsRef.current = googleMaps;
        mapRef.current = new googleMaps.maps.Map(containerRef.current, {
          center: dallasCenter,
          zoom: 10,
          clickableIcons: true,
          disableDefaultUI: true,
          fullscreenControl: false,
          gestureHandling: "greedy",
          keyboardShortcuts: false,
          mapTypeControl: false,
          streetViewControl: false,
          styles: rideMapStyles,
          zoomControl: true,
          zoomControlOptions: {
            position: googleMaps.maps.ControlPosition.LEFT_TOP,
          },
        });
        fitTripBounds(googleMaps, mapRef.current, null, null, null);
        setMapReady((ready) => ready + 1);
      })
      .catch(() => {
        if (active) setLoadError("Google Maps could not load. Check the browser API key and restrictions.");
      });

    return () => {
      active = false;
      pickupMarkerRef.current?.setMap(null);
      dropoffMarkerRef.current?.setMap(null);
      routeLineRef.current?.setMap(null);
      mapRef.current = null;
    };
  }, [apiKey]);

  useEffect(() => {
    const googleMaps = googleMapsRef.current;
    const map = mapRef.current;
    if (!googleMaps || !map) return;

    pickupMarkerRef.current?.setMap(null);
    dropoffMarkerRef.current?.setMap(null);
    routeLineRef.current?.setMap(null);

    if (hasPlaceCoordinates(pickup)) {
      pickupMarkerRef.current = new googleMaps.maps.Marker({
        map,
        position: { lat: pickup.lat, lng: pickup.lon },
        title: pickup.title,
        icon: markerIcon(googleMaps, "pickup"),
      });
    }

    if (hasPlaceCoordinates(dropoff)) {
      dropoffMarkerRef.current = new googleMaps.maps.Marker({
        map,
        position: { lat: dropoff.lat, lng: dropoff.lon },
        title: dropoff.title,
        icon: markerIcon(googleMaps, "dropoff"),
      });
    }

    if (route?.geometry.length) {
      routeLineRef.current = new googleMaps.maps.Polyline({
        map,
        path: route.geometry.map(([lat, lon]) => ({ lat, lng: lon })),
        strokeColor: "#111827",
        strokeOpacity: 0.95,
        strokeWeight: 5,
      });
    }

    fitTripBounds(googleMaps, map, pickup, dropoff, route);
  }, [dropoff, mapReady, pickup, route]);

  if (!apiKey || loadError) {
    return (
      <div className="flex h-full min-h-[360px] items-center justify-center bg-neutral-100 p-6 text-center">
        <div className="max-w-sm">
          <p className="text-base font-black text-black">Google Maps key needed</p>
          <p className="mt-2 text-sm leading-6 text-neutral-600">
            {loadError || "Add NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY to show the Google map here."}
          </p>
        </div>
      </div>
    );
  }

  return <div ref={containerRef} className="h-full min-h-[360px] w-full" aria-label="Trip map" />;
}
