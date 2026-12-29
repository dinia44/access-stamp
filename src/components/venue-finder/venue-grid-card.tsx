"use client";

import { VenueReportLink } from "./venue-search-context";
import { VenueConfidenceBadge } from "@/components/design-system/venue-confidence-badge";
import type { Venue } from "@/lib/mock-data";
import { getVenueFeatureChipItems } from "@/components/venue/feature-chip";
import {
  computeAccessScore,
  getVenueDistanceLabel,
  getVenuePhoto,
} from "@/lib/venue-access-score";
import type { VenueCoordinates } from "@/lib/venue-coordinates";
import { formatVenueLocation } from "@/lib/venue-card-theme";
import { KnownUnknowns } from "@/components/venue/KnownUnknowns";
import {
  countVenueUnknowns,
  isDemoVenue,
  mapVenueVerificationStatus,
} from "@/lib/venue-card";
import { getAccessScorePresentation } from "@/lib/venue-finder-cro";
import {
  shouldShowAccessScore,
  toVerificationType,
} from "@/lib/venue-verification";

type Props = {
  venue: Venue;
  userCenter?: VenueCoordinates | null;
  selected?: boolean;
  onSelect?: () => void;
};

export function DecisionFacts({ venue }: { venue: Venue }) {
  const { entranceWidthCm, toiletDoorWidthCm } = venue.measurements ?? {};
  const sides = ["Left", "Right"].filter(
    (side) => venue.features[side + "-side transfer"] === "yes",
  );
  return (
    <div className="finder-facts">
      <dl aria-label="Key access facts">
        <div>
          <dt>Entrance</dt>
          <dd>{entranceWidthCm ? `${entranceWidthCm} cm` : "Unknown"}</dd>
        </div>
        <div>
          <dt>Toilet door</dt>
          <dd>{toiletDoorWidthCm ? `${toiletDoorWidthCm} cm` : "Unknown"}</dd>
        </div>
        <div>
          <dt>Transfer side</dt>
          <dd>{sides.join(" and ") || "Unknown"}</dd>
        </div>
      </dl>
      <p>
        {getVenueFeatureChipItems(venue)
          .slice(0, 3)
          .map((chip) => chip.label)
          .join(" · ")}
      </p>
    </div>
  );
}

export function VenueGridCard({
  venue,
  userCenter,
  selected,
  onSelect,
}: Props) {
  const photo = getVenuePhoto(venue);
  const score = computeAccessScore(venue);
  const showScore =
    shouldShowAccessScore(toVerificationType(venue.verification)) &&
    score != null;
  const scoreStyle = showScore ? getAccessScorePresentation(score) : null;
  const distance = getVenueDistanceLabel(venue, userCenter);
  const unknownCount = countVenueUnknowns(venue);
  const confidenceStatus = mapVenueVerificationStatus(venue.verification);
  const isDemo = isDemoVenue(venue);

  return (
    <article
      id={`venue-${venue.slug}`}
      className={`group overflow-hidden border-t border-current transition ${
        selected ? "ring-2 ring-[var(--color-brand)]" : ""
      }`}
    >
      {venue.photos?.length ? (
        <div className="relative aspect-[2/1] overflow-hidden bg-background-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.src}
            alt={photo.alt}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.hidden = true;
              e.currentTarget.nextElementSibling?.removeAttribute("hidden");
            }}
          />
          <p hidden className="p-12 text-center text-heading">
            Photo unavailable. Check the listed access details below.
          </p>

          {isDemo ? (
            <span className="absolute left-3 top-3 rounded-full bg-[var(--color-information-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-information)]">
              Example photo
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-muted">{venue.type}</p>
          {scoreStyle ? (
            <span
              className="rounded-full px-2 py-1 text-xs font-semibold"
              style={{
                color: scoreStyle.textColor,
                backgroundColor: scoreStyle.backgroundColor,
              }}
            >
              {scoreStyle.formatted}
            </span>
          ) : null}
        </div>

        <h3 className="mt-1 text-lg font-semibold tracking-[-0.02em] text-heading">
          <VenueReportLink
            slug={venue.slug}
            aria-label={`View access details for ${venue.name}`}
            className="block py-2 text-2xl underline underline-offset-4"
          >
            {venue.name}
          </VenueReportLink>
        </h3>
        <p className="mt-1 text-sm text-muted">
          {formatVenueLocation(venue.location)}
          {distance && !isDemo ? ` · ${distance}` : ""}
        </p>

        <div className="mt-3">
          <VenueConfidenceBadge status={confidenceStatus} showHint={false} />
        </div>

        <DecisionFacts venue={venue} />

        {unknownCount > 0 ? (
          <KnownUnknowns
            count={unknownCount}
            className="mt-3 text-xs font-medium text-muted"
          />
        ) : null}

        <div className="mt-4 flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <VenueReportLink
              slug={venue.slug}
              fit
              aria-label={`Check ${venue.name} against my needs`}
              className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[var(--color-brand)] hover:underline"
            >
              Check against my needs
            </VenueReportLink>
            {onSelect ? (
              <button
                type="button"
                onClick={onSelect}
                className="inline-flex min-h-[44px] items-center gap-1 text-sm font-medium text-muted hover:text-heading"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden
                >
                  <path d="M12 21s7-4.5 7-11a7 7 0 1 0-14 0c0 6.5 7 11 7 11z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
                {selected ? "Selected on map" : "Show on map"}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
