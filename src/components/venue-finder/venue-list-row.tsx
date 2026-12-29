"use client";

import { DecisionFacts } from "./venue-grid-card";
import { VenueReportLink } from "./venue-search-context";
import { VenueConfidenceBadge } from "@/components/design-system/venue-confidence-badge";
import type { Venue } from "@/lib/mock-data";
import { getVenueDistanceLabel, getVenuePhoto } from "@/lib/venue-access-score";
import type { VenueCoordinates } from "@/lib/venue-coordinates";
import { formatVenueLocation } from "@/lib/venue-card-theme";
import { isDemoVenue, mapVenueVerificationStatus } from "@/lib/venue-card";
import { countVenueUnknowns } from "@/lib/venue-card";

type Props = {
  venue: Venue;
  userCenter?: VenueCoordinates | null;
  selected?: boolean;
  onSelect?: () => void;
};

export function VenueListRow({ venue, userCenter, selected, onSelect }: Props) {
  const distance = getVenueDistanceLabel(venue, userCenter);
  const confidenceStatus = mapVenueVerificationStatus(venue.verification);
  const isDemo = isDemoVenue(venue);

  const photo = getVenuePhoto(venue);
  const unknown = countVenueUnknowns(venue);
  return (
    <article
      id={`venue-${venue.slug}`}
      className="finder-entry"
      data-selected={selected}
    >
      {venue.photos?.length ? (
        <div className="finder-thumb">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.src}
            alt={photo.alt}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.hidden = true;
            }}
          />
          {isDemo && <span>Example photo</span>}
        </div>
      ) : null}
      <div className="finder-name">
        <p className="field-label">
          {venue.type} {isDemo && " / Example"}
        </p>
        <h3>
          <VenueReportLink
            slug={venue.slug}
            aria-label={`View access details for ${venue.name}`}
          >
            {venue.name}
          </VenueReportLink>
        </h3>
        <p>
          {formatVenueLocation(venue.location)}
          {distance && !isDemo ? ` · ${distance}` : ""}
        </p>
        {!isDemo && (
          <VenueConfidenceBadge status={confidenceStatus} showHint={false} />
        )}
      </div>
      <div className="finder-detail">
        <DecisionFacts venue={venue} />
        {unknown > 0 && (
          <p>
            {unknown} {unknown === 1 ? "detail needs" : "details need"} checking
          </p>
        )}
        <div className="flex flex-wrap gap-x-5 font-semibold underline">
          <VenueReportLink
            slug={venue.slug}
            fit
            className="py-3"
            aria-label={`Check ${venue.name} against my needs`}
          >
            Compare with my chair
          </VenueReportLink>
          {onSelect && (
            <button type="button" className="py-3" onClick={onSelect}>
              Show on map
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
