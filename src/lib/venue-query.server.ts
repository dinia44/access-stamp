import { SAMPLE_VENUES } from "@/lib/venue-legacy";
import { isDemoVenue } from "@/lib/venue-card";
import { getFilteredVenuesWithMeta } from "@/lib/venue-finder-params";
import { PAGE_SIZE, type Query, type Results } from "@/lib/venue-page";

const bySlug = new Map(SAMPLE_VENUES.map(venue => [venue.slug,venue]));
export function queryVenuePage(search: Query): Results {
  const order = new Map(search.nearby?.map((slug,i) => [slug,i]));
  const pool = search.nearby ? Array.from(order.keys()).flatMap(slug => bySlug.get(slug) ?? []) : SAMPLE_VENUES;
  const { venues } = getFilteredVenuesWithMeta(pool, search);
  if (search.nearby && search.sortBy === "Distance") venues.sort((a,b) => order.get(a.slug)! - order.get(b.slug)!);
  const page = Math.max(1, Math.min(search.page || 1, Math.ceil(venues.length/PAGE_SIZE)));
  return { total: venues.length, demos: venues.filter(isDemoVenue).length, page,
    venues: venues.slice((page-1)*PAGE_SIZE, page*PAGE_SIZE).map(venue => ({
      ...venue, photos: venue.photos?.slice(0,1), locationSnapshot: undefined, contact: undefined,
    })),
  };
}

