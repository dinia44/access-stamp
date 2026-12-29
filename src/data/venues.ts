import venueSeed from "./venue-seed.json";
import { completeVenueFeatures } from "@/lib/venue-access-features";

export type VenueCategory =
  | "Restaurant"
  | "Café"
  | "Arts & Culture"
  | "Entertainment"
  | "Leisure"
  | "Shopping"
  | "Outdoor"
  | "Other";

export type VenueFeatureKey =
  | "step_free"
  | "accessible_toilet"
  | "parking"
  | "lift"
  | "hearing_loop"
  | "quiet_space"
  | "assistance"
  | "seating";

import type { VerificationType } from "@/lib/venue-verification";
import { currentEvidence, hasValidAuditRecord, toVerificationType, type AuditRecord } from "@/lib/venue-verification";

export type VenueVerification = VerificationType;
export type VenueConfidence = "High" | "Medium" | "Low";
export type ScoreBandLabel = "Excellent access" | "Good access" | "Limited access";

export type VenueImage = {
  src: string;
  alt: string;
};

export type VenuePhoto = VenueImage & {
  label: string;
  measurement?: string;
};

export type VenueMeasurements = {
  /** Additional openings on a named route. Evidence key is opening:<id>. */
  openings?: Array<{ id:string; route:string; label:string; widthCm:number }>;
  entranceWidthCm?: number;
  toiletDoorWidthCm?: number;
  turningSpaceCm?: number;
  clearanceCm: number;
};

export type VenueContactDetails = {
  website?: string;
  phone?: string;
  address?: string;
  sourceUrl: string;
  checkedAt: string;
};

export type FieldEvidence = {
  source: string;
  owner: string;
  checked: string;
  recheck: string;
  disputed?: boolean;
};
export type Venue = {
  id: string;
  slug: string;
  name: string;
  town: string;
  area: string;
  postcodePrefix: string;
  category: VenueCategory;
  accessScore: number;
  features: VenueFeatureKey[];
  images: VenueImage[];
  summary: string;
  verification: VenueVerification;
  confidence: VenueConfidence;
  lastUpdated: string;
  tags: string[];
  featuresDetail: Record<string, "yes" | "no" | "unknown">;
  photos: VenuePhoto[];
  locationSnapshot?: { src: string; alt: string };
  evidence?: Record<string, FieldEvidence>;
  measurements?: VenueMeasurements;
  contact?: VenueContactDetails;
};

type VenueSeedRecord = {
  id: string;
  slug: string;
  name: string;
  location: string;
  type: string;
  accessScore: number;
  summary: string;
  tags: string[];
  verification: "Community reported" | "Access Stamp checked" | "Not yet verified" | "Demo listing" | VerificationType;
  verificationType?: VerificationType;
  auditRecord?: AuditRecord;
  evidence?: Record<string, FieldEvidence>;
  measurements?: VenueMeasurements;
  contact?: VenueContactDetails;
  lastUpdated: string;
  confidence: VenueConfidence;
  features: Record<string, "yes" | "no" | "unknown">;
  photos?: VenuePhoto[];
  locationSnapshot?: { src: string; alt: string };
};

const CATEGORY_MAP: Record<string, VenueCategory> = {
  Restaurant: "Restaurant",
  Café: "Café",
  "Arts & Culture": "Arts & Culture",
  Entertainment: "Entertainment",
  Leisure: "Leisure",
  Shopping: "Shopping",
  Outdoor: "Outdoor",
  Hotel: "Other",
  "Pub & Bar": "Other",
  Healthcare: "Other",
  "Sports & Fitness": "Other",
};

function parseLocation(location: string): { town: string; area: string; postcodePrefix: string } {
  const parts = location.split(",").map((part) => part.trim());
  const town = parts[0] ?? location;
  const tail = parts.slice(1).join(", ");
  const postcodeMatch = tail.match(/\b([A-Z]{1,2}\d{1,2})\b/i);
  const postcodePrefix = (postcodeMatch?.[1]?.toUpperCase() ?? tail) || town;
  const area = tail.replace(/\b[A-Z]{1,2}\d{1,2}\b/i, "").trim() || town;
  return { town, area, postcodePrefix };
}

function mapVerification(record: VenueSeedRecord): VenueVerification {
  const type = record.verificationType ?? toVerificationType(record.verification);
  if(type==="onsite_audited" && !hasValidAuditRecord(record.auditRecord)) return "unverified";
  return type;
}

function deriveFeatureKeys(
  features: Record<string, "yes" | "no" | "unknown">,
): VenueFeatureKey[] {
  const keys: VenueFeatureKey[] = [];
  if (features["Step-free entrance"] === "yes") keys.push("step_free");
  if (features["Accessible toilet"] === "yes") keys.push("accessible_toilet");
  if (features["Nearby Blue Badge parking"] === "yes") keys.push("parking");
  if (features["Lift access"] === "yes") keys.push("lift");
  if (features["Hearing loop"] === "yes") keys.push("hearing_loop");
  if (features["Quiet environment"] === "yes") keys.push("quiet_space");
  if (features["Staff assistance"] === "yes") keys.push("assistance");
  if (features["Wheelchair seating"] === "yes") keys.push("seating");
  return keys;
}

function toCanonicalVenue(record: VenueSeedRecord): Venue {
  const { town, area, postcodePrefix } = parseLocation(record.location);
  const features = completeVenueFeatures(record.features);
  const demo = mapVerification(record) === "demo";
  const usable = (key: string) => demo || currentEvidence(record.evidence?.[key]);
  for (const key of Object.keys(features)) if (!usable(key)) features[key] = "unknown";
  const photos = (record.photos ?? []).map((photo) => ({
    src: photo.src,
    alt: photo.alt,
    label: photo.label,
    measurement: photo.measurement,
  }));

  return {
    id: record.id,
    slug: record.slug,
    name: record.name,
    town,
    area,
    postcodePrefix,
    category: CATEGORY_MAP[record.type] ?? "Other",
    accessScore: record.accessScore,
    features: deriveFeatureKeys(features),
    images: photos.map(({ src, alt }) => ({ src, alt })),
    summary: record.summary,
    verification: mapVerification(record),
    confidence: record.confidence,
    lastUpdated: record.lastUpdated,
    tags: record.tags,
    featuresDetail: features,
    photos,
    locationSnapshot: record.locationSnapshot,
    evidence: record.evidence,
    measurements: record.measurements && {
      clearanceCm: record.measurements.clearanceCm,
      openings: record.measurements.openings?.filter(o=>usable("opening:"+o.id)),
      entranceWidthCm: usable("entranceWidthCm") ? record.measurements.entranceWidthCm : undefined,
      toiletDoorWidthCm: usable("toiletDoorWidthCm") ? record.measurements.toiletDoorWidthCm : undefined,
      turningSpaceCm: usable("turningSpaceCm") ? record.measurements.turningSpaceCm : undefined,
    },
    contact: record.contact,
  };
}

export function getScoreBand(score: number): ScoreBandLabel {
  if (score >= 85) return "Excellent access";
  if (score >= 70) return "Good access";
  return "Limited access";
}

let revisionDay = "";
let current: Venue[] = [];
export function currentVenues() {
  const day = new Date().toISOString().slice(0,10);
  if (day !== revisionDay) {
    current = (venueSeed as VenueSeedRecord[]).map(toCanonicalVenue);
    revisionDay = day;
  }
  return current;
}
export const VENUES = currentVenues();

export function getVenueBySlug(slug: string): Venue | undefined {
  return currentVenues().find((venue) => venue.slug === slug);
}

/** Venue with the richest photo set — used for homepage hero sample report. */
export function getHeroSampleVenue(): Venue {
  return (
    VENUES.reduce<Venue | null>((best, venue) => {
      if (!best || venue.photos.length > best.photos.length) return venue;
      return best;
    }, null) ?? VENUES[0]
  );
}

export const HOME_VENUE_SLUGS = [
  "harbour-kitchen-liverpool",
  "royal-armouries-leeds",
  "gallery-cafe-manchester",
  "cardiff-community-hub",
  "pump-room-tea-room-bath",
  "tate-st-ives-gallery",
] as const;

export function getHomepageVenues(): Venue[] {
  const bySlug = new Map(VENUES.map((venue) => [venue.slug, venue]));
  return HOME_VENUE_SLUGS.map((slug) => bySlug.get(slug)).filter((venue): venue is Venue => Boolean(venue));
}
