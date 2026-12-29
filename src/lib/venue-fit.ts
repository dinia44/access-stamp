import type { Venue } from "@/lib/mock-data";
import {
  getMeasurementLabel,
  toVerificationType,
} from "@/lib/venue-verification";

/** Extra clearance (cm) assumed between chair outer width and clear opening — hinges, weather strips, approach angle. */
export const DOOR_CLEARANCE_CM = 5;

export type VenueOpening = { label: string; widthCm: number };
export type VenueAuditNumbers = {
  doorClearCm: number | null;
  turningSpaceCm: number | null;
  measurementNotes: string[];
  openings: VenueOpening[];
};

export type UserChairDims = {
  overallWidthCm?: number;
  overallLengthCm?: number;
};

/** Only structured measurements participate. Captions are retained separately. */
export function parseVenueAuditMeasurements(venue: Venue): VenueAuditNumbers {
  const openings: VenueOpening[] = [];
  const valid = (value: number | undefined): value is number =>
    value != null && Number.isFinite(value) && value > 0;
  if (valid(venue.measurements?.entranceWidthCm))
    openings.push({
      label: "Entrance",
      widthCm: venue.measurements.entranceWidthCm,
    });
  if (valid(venue.measurements?.toiletDoorWidthCm))
    openings.push({
      label: "Toilet door",
      widthCm: venue.measurements.toiletDoorWidthCm,
    });
  for (const opening of venue.measurements?.openings ?? []) {
    if (
      valid(opening.widthCm) &&
      opening.label.trim() &&
      opening.route.trim()
    ) {
      openings.push({
        label: opening.route + " / " + opening.label,
        widthCm: opening.widthCm,
      });
    }
  }
  const turningSpaceCm = valid(venue.measurements?.turningSpaceCm)
    ? venue.measurements.turningSpaceCm
    : null;
  const measurementNotes = openings.map(
    ({ label, widthCm }) => label + ": " + widthCm + " cm",
  );
  for (const photo of venue.photos ?? []) {
    if (photo.measurement?.trim())
      measurementNotes.push(
        "Caption only, excluded from fit: " + photo.measurement.trim(),
      );
  }
  return {
    openings,
    doorClearCm: openings.length
      ? Math.min(...openings.map((opening) => opening.widthCm))
      : null,
    turningSpaceCm,
    measurementNotes,
  };
}

/**
 * Best-effort parse of user-supplied chair dimensions from chat or form input.
 */
export function parseUserChairDimensions(text: string): UserChairDims {
  const t = text.trim();
  if (!t) return {};

  if (/\d\s*(inches|inch|in|ft|feet|mm|metres?|m)\b|["″×]|\d\s*x\s*\d/i.test(t))
    return {};
  if ((t.match(/\d+(?:[.,]\d+)?\s*cm\b/gi) ?? []).length !== 1) return {};
  const match = t.match(
    /\b(?:powerchair|wheelchair|chair)(?:['’]s)?\s+(?:(?:overall|outer)\s+)?(?:width\s*)?(?:(?:is|measures)\s*|:\s*)?(\d{2,3}(?:[.,]\d+)?)\s*cm\b/i,
  );
  if (
    !match ||
    !/\b(?:outer|overall)\b/i.test(match[0]) ||
    (!/width/i.test(match[0]) && !/cm\s+(?:wide|across)\b/i.test(t))
  )
    return {};
  const width = Number(match[1].replace(",", "."));
  return Number.isFinite(width) ? { overallWidthCm: width } : {};
}

export type FitAssessment = {
  summary: string;
  detailLines: string[];
};

/** Compare every documented opening; never infer whole-venue suitability. */
export function assessChairAgainstVenue(
  chair: UserChairDims,
  venue: Venue,
): FitAssessment {
  const width = chair.overallWidthCm;
  if (width == null || !Number.isFinite(width) || width < 40 || width > 130) {
    return {
      summary: "Enter your chair’s overall outer width between 40 and 130 cm.",
      detailLines: [],
    };
  }
  const audit = parseVenueAuditMeasurements(venue);
  const required = Number((width + DOOR_CLEARANCE_CM).toFixed(6));
  const type = toVerificationType(venue.verificationType ?? venue.verification);
  const demo = type === "demo";
  const detailLines = [
    getMeasurementLabel(type),
    ...(demo
      ? [
          "Demonstration measurements only — this result is not evidence for a real visit.",
        ]
      : []),
    `Chair width ${width} cm + planning allowance ${DOOR_CLEARANCE_CM} cm = ${required} cm required clear opening.`,
    ...audit.openings.map(({ label, widthCm }) => {
      const difference = Number((widthCm - required).toFixed(6));
      const margin =
        difference === 0
          ? "Exactly at the planning allowance"
          : difference > 0
            ? difference + " cm to spare after the allowance"
            : Math.abs(difference) + " cm short of the allowance";
      return `${label}: ${widthCm} cm — ${difference >= 0 ? "within the listed width including allowance" : "insufficient clearance including allowance"}.\n${margin}.`;
    }),
    "This checks only the listed widths. Internal routes, turning space, door operation and temporary obstructions still need checking.",
  ];
  if (!audit.openings.length) {
    return {
      summary: `${demo ? "Example comparison only. " : ""}No measured doorway widths are available. A feature label alone cannot establish whether your chair fits.`,
      detailLines,
    };
  }
  const barriers = audit.openings.filter(
    (opening) => required > opening.widthCm,
  );
  return {
    summary:
      (demo ? "Example comparison only. " : "") +
      (barriers.length
        ? `Insufficient clearance at ${barriers.map((opening) => opening.label.toLowerCase()).join(" and ")}: your chair plus allowance needs ${required} cm.`
        : "Within the listed doorway widths, including the planning allowance. This does not establish access throughout the venue."),
    detailLines,
  };
}

export function formatVenueAuditContextForPrompt(venue: Venue): string {
  const audit = parseVenueAuditMeasurements(venue);
  const lines = [
    `Venue: ${venue.name} (${venue.location})`,
    toVerificationType(venue.verificationType ?? venue.verification) === "demo"
      ? "DEMO DATA: all features, dates and measurements are illustrative, not verified facts. Do not recommend this listing for a real visit."
      : `Verification: ${venue.verification}; confidence: ${venue.confidence}; updated: ${venue.lastUpdated}`,
    `Measurement source: ${getMeasurementLabel(toVerificationType(venue.verificationType ?? venue.verification))}`,
    `Summary: ${venue.summary}`,
    `Features: ${JSON.stringify(venue.features)}`,
  ];
  if (audit.measurementNotes.length) {
    lines.push(
      "Structured openings: " +
        audit.openings
          .map((o) => o.label + " " + o.widthCm + " cm")
          .join(" | "),
    );
    lines.push(
      `Parsed: door clear cm ≈ ${audit.doorClearCm ?? "unknown"}, turning cm ≈ ${audit.turningSpaceCm ?? "unknown"}`,
    );
  } else {
    lines.push("Photo caption measurements: none parsed.");
  }
  return lines.join("\n");
}
