export type PlaceSuggestion = {
  id: string;
  title: string;
  subtitle: string;
  label: string;
  lat?: number;
  lon?: number;
  placeId?: string;
  category?: string;
};

export type ResolvedPlaceSuggestion = PlaceSuggestion & {
  lat: number;
  lon: number;
};

export type RouteEstimate = {
  distanceMeters: number;
  durationSeconds: number;
  geometry: Array<[number, number]>;
};

export function hasPlaceCoordinates(place: PlaceSuggestion | null): place is ResolvedPlaceSuggestion {
  return Boolean(place && Number.isFinite(place.lat) && Number.isFinite(place.lon));
}

export function milesFromMeters(meters: number) {
  return meters / 1609.344;
}

export function formatDistance(meters: number) {
  const miles = milesFromMeters(meters);
  return `${miles.toFixed(miles >= 10 ? 0 : 1)} mi`;
}

export function formatDuration(seconds: number) {
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) return `${minutes} min`;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes ? `${hours} hr ${remainingMinutes} min` : `${hours} hr`;
}

export function parseCoordinate(value: string | undefined) {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}
