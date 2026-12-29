"use client";

import { SITE_FOCUS } from "@/lib/site-design";
import {
  formatVenueFinderLocationLine,
  type VenueFinderSort,
} from "@/lib/venue-finder-params";
import { VenueFinderActiveFiltersSummary } from "./venue-finder-active-filters";

const SORT_OPTIONS: VenueFinderSort[] = ["Best match", "Evidence confidence"];

type Props = {
  resultCount: number;
  demoCount: number;
  locating: boolean;
  geocoding?: boolean;
  location?: string;
  query?: string;
  hasSearchContext: boolean;
  selectedFilters: string[];
  sortBy: VenueFinderSort;
  onSortChange: (sort: VenueFinderSort) => void;
  onRemoveFilter?: (key: string) => void;
  onChangeLocation?: () => void;
  onClearAll?: () => void;
  viewMode: "grid" | "list" | "map";
  onViewModeChange: (mode: "grid" | "list" | "map") => void;
};

export function VenueResultsHeader({
  resultCount,
  demoCount,
  locating,
  geocoding = false,
  location,
  query,
  hasSearchContext,
  selectedFilters,
  sortBy,
  onSortChange,
  onRemoveFilter,
  onChangeLocation,
  onClearAll,
  viewMode,
  onViewModeChange,
}: Props) {
  const venueLabel = resultCount === 1 ? "venue" : "venues";
  const locationLine = formatVenueFinderLocationLine(location);
  const trimmedQuery = query?.trim();

  let statusMessage: string;
  if (locating) {
    statusMessage = "Finding your location…";
  } else if (geocoding) {
    statusMessage = `Looking up ${location?.trim() || "that place"}…`;
  } else if (hasSearchContext) {
    const queryPart = trimmedQuery ? ` for “${trimmedQuery}”` : "";
    statusMessage = `${resultCount} ${venueLabel} found${queryPart}. ${locationLine}.`;
  } else {
    statusMessage = locationLine;
  }

  return (
    <header className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="venue-results-heading"
            className="text-2xl font-semibold tracking-[-0.03em] text-heading sm:text-3xl"
          >
            {hasSearchContext ? (
              <>
                <span className="tabular-nums">{resultCount}</span> {venueLabel}{" "}
                found
              </>
            ) : (
              "Example listings"
            )}
          </h2>
          <p
            role="status"
            className={
              hasSearchContext || locating || geocoding
                ? "mt-2 text-base leading-7 text-muted"
                : "sr-only"
            }
            aria-live="polite"
            aria-atomic="true"
          >
            {locating || geocoding ? (
              statusMessage
            ) : (
              <>
                <span className="font-medium text-heading">{locationLine}</span>
                {trimmedQuery ? (
                  <span className="sr-only">
                    {" "}
                    Searching for {trimmedQuery}. {resultCount} {venueLabel}{" "}
                    found.
                  </span>
                ) : (
                  <span className="sr-only">
                    {" "}
                    {resultCount} {venueLabel} shown.
                  </span>
                )}
                {onChangeLocation && hasSearchContext ? (
                  <>
                    {" "}
                    <button
                      type="button"
                      className={`font-semibold text-[var(--color-secondary)] underline-offset-2 hover:underline ${SITE_FOCUS}`}
                      onClick={onChangeLocation}
                    >
                      Change location
                    </button>
                  </>
                ) : null}
              </>
            )}
          </p>
          <p className="text-sm text-muted">
            {demoCount === resultCount
              ? `${demoCount} example${demoCount === 1 ? "" : "s"} · unverified`
              : `${resultCount - demoCount} reviewed or submitted venues · ${demoCount} product examples.`}
          </p>
          <VenueFinderActiveFiltersSummary
            selectedFilters={selectedFilters}
            onRemove={onRemoveFilter}
          />
        </div>

        <div className="vf-controls flex flex-wrap items-center gap-2">
          <label className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-semibold text-heading shadow-sm">
            <span className="sr-only">Sort venues</span>
            <select
              value={sortBy}
              onChange={(event) =>
                onSortChange(event.target.value as VenueFinderSort)
              }
              className="bg-transparent text-sm font-semibold text-[var(--color-secondary)] focus:outline-none"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <div
            className="inline-flex rounded-lg border border-border bg-card p-1 shadow-sm"
            role="group"
            aria-label="View mode"
          >
            <button
              type="button"
              className={`min-h-[44px] rounded-xl px-3 text-sm font-semibold ${viewMode === "grid" ? "bg-background-2 text-heading" : "text-muted"} ${SITE_FOCUS}`}
              aria-pressed={viewMode === "grid"}
              onClick={() => onViewModeChange("grid")}
            >
              Grid
            </button>
            <button
              type="button"
              className={`min-h-[44px] rounded-xl px-3 text-sm font-semibold ${viewMode === "list" ? "bg-background-2 text-heading" : "text-muted"} ${SITE_FOCUS}`}
              aria-pressed={viewMode === "list"}
              onClick={() => onViewModeChange("list")}
            >
              List
            </button>
            <button
              type="button"
              className={`min-h-[44px] rounded-xl px-3 text-sm font-semibold ${viewMode === "map" ? "bg-background-2 text-heading" : "text-muted"} ${SITE_FOCUS}`}
              aria-pressed={viewMode === "map"}
              onClick={() => onViewModeChange("map")}
            >
              Map
            </button>
          </div>
        </div>
      </div>

      {hasSearchContext && onClearAll ? (
        <button
          type="button"
          className={`inline-flex min-h-[44px] w-fit items-center text-sm font-semibold text-[var(--color-secondary)] underline-offset-2 hover:underline ${SITE_FOCUS}`}
          onClick={onClearAll}
        >
          Clear all search and filters
        </button>
      ) : null}
    </header>
  );
}
