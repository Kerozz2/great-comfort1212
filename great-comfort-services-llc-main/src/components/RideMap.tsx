"use client";

import dynamic from "next/dynamic";
import type { PlaceSuggestion, RouteEstimate } from "@/lib/geo";
import { formatDistance, formatDuration } from "@/lib/geo";

const RideMapCanvas = dynamic(() => import("@/components/RideMapCanvas").then((module) => module.RideMapCanvas), {
  ssr: false,
  loading: () => <div className="h-full min-h-[360px] animate-pulse bg-neutral-100" />,
});

export function RideMap({
  pickup,
  dropoff,
  route,
}: {
  pickup: PlaceSuggestion | null;
  dropoff: PlaceSuggestion | null;
  route: RouteEstimate | null;
}) {
  return (
    <div className="relative h-full min-h-[360px] overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100">
      <RideMapCanvas pickup={pickup} dropoff={dropoff} route={route} />

      {route ? (
        <div className="absolute bottom-4 left-4 rounded-lg bg-white/95 px-4 py-3 text-sm font-bold text-black shadow-lg">
          {formatDistance(route.distanceMeters)} · {formatDuration(route.durationSeconds)}
        </div>
      ) : null}
    </div>
  );
}
