import { toLegacyVenue } from "@/lib/venue-legacy";
import { currentVenues } from "@/data/venues";
import { isDemoVenue } from "@/lib/venue-card";
import { getFilteredVenuesWithMeta } from "@/lib/venue-finder-params";
import { PAGE_SIZE, type Query, type Results } from "@/lib/venue-page";

function makeIndex(records: ReturnType<typeof currentVenues>) {
  const venues = records.map(toLegacyVenue);
  const bySlug = new Map(venues.map((venue) => [venue.slug, venue]));
  return { records, venues, bySlug };
}
let index = makeIndex(currentVenues());
export function queryVenuePage(search: Query): Results {
  const records = currentVenues();
  if (index.records !== records) index = makeIndex(records);
  const { bySlug, venues: all } = index;
  const order = new Map(search.nearby?.map((slug, i) => [slug, i]));
  const pool = search.nearby
    ? Array.from(order.keys()).flatMap((slug) => bySlug.get(slug) ?? [])
    : all;
  const { venues } = getFilteredVenuesWithMeta(pool, search);
  if (search.nearby && search.sortBy === "Distance")
    venues.sort((a, b) => order.get(a.slug)! - order.get(b.slug)!);
  const page = Math.max(
    1,
    Math.min(search.page || 1, Math.ceil(venues.length / PAGE_SIZE)),
  );
  return {
    total: venues.length,
    demos: venues.filter(isDemoVenue).length,
    page,
    venues: venues
      .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
      .map((venue) => ({
        ...venue,
        photos: venue.photos?.slice(0, 1),
        locationSnapshot: undefined,
        contact: undefined,
      })),
  };
}
