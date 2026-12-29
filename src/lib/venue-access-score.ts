import type { Venue } from "@/lib/mock-data";
import { CLOUDINARY_MEDIA } from "@/lib/cloudinary-media";
import { getDisplayAccessScore } from "@/lib/venue-score";
import {
  getVenueCoordinates,
  type VenueCoordinates,
} from "@/lib/venue-coordinates";
import { formatDistanceKm, haversineDistanceKm } from "@/lib/venue-geography";
import { themeFromVenueType } from "@/lib/venue-finder-category";
import { getThemeFallbackPhoto } from "@/lib/venue-finder-images";

/** Legacy score entry point — returns null; suitability is personal. */
export function computeAccessScore(venue: Venue): number | null {
  return getDisplayAccessScore(venue);
}

export function getVenueDistanceLabel(
  venue: Venue,
  userCenter?: VenueCoordinates | null,
): string {
  const coords = getVenueCoordinates(venue);
  if (userCenter && coords) {
    return formatDistanceKm(haversineDistanceKm(userCenter, coords));
  }
  return "";
}

export function getVenuePhoto(venue: Venue): { src: string; alt: string } {
  if (venue.photos?.[0]) {
    return { src: venue.photos[0].src, alt: venue.photos[0].alt };
  }
  if (venue.verificationType === "demo")
    return {
      src: "/field/facade-sm.svg",
      alt: "Access Stamp storefront illustration",
    };
  const fallback = getThemeFallbackPhoto(themeFromVenueType(venue.type));
  return {
    src: fallback.src || CLOUDINARY_MEDIA.placeholderVenue,
    alt: fallback.alt || `${venue.name} placeholder image`,
  };
}
