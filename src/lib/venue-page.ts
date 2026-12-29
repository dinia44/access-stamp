import type { Venue } from "@/lib/venue-legacy";
import type { VenueFinderSearchState } from "@/lib/venue-finder-params";
import { VENUE_COORDINATES } from "@/lib/venue-coordinates";
import {
  haversineDistanceKm,
  parseCoordinatePair,
} from "@/lib/venue-geography";

export const PAGE_SIZE = 12;
export type Results = {
  venues: Venue[];
  total: number;
  demos: number;
  page: number;
};
export type Query = Omit<VenueFinderSearchState, "center" | "viewMode"> & {
  nearby?: string[];
};

// Only send public venue IDs for a proximity search. Device coordinates stay in this tab.
export function pageQuery({
  query,
  location,
  filters,
  center,
  page,
  sortBy,
}: VenueFinderSearchState): Query {
  const point =
    parseCoordinatePair(location) ??
    (/^(near me|[a-z]{1,2}\d[a-z\d]?\s*\d[a-z]{2})$/i.test(location.trim())
      ? center
      : null);
  const nearby = point
    ? Object.entries(VENUE_COORDINATES)
        .map(([slug, coords]) => ({
          slug,
          km: haversineDistanceKm(point, coords),
        }))
        .filter((row) => row.km <= 25)
        .sort((a, b) => a.km - b.km)
        .map((row) => row.slug)
    : undefined;
  return {
    query,
    location: point ? "" : location,
    filters,
    page: page ?? 1,
    sortBy: sortBy ?? (point ? "Distance" : "Best match"),
    nearby,
  };
}
