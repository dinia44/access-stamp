"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  pageQuery,
  PAGE_SIZE as VENUES_PER_PAGE,
  type Results,
} from "@/lib/venue-page";

import type { VenueCoordinates } from "@/lib/venue-coordinates";
import { parseCoordinatePair } from "@/lib/venue-geography";
import {
  hasVenueFinderSearchContext,
  parseVenueFinderSearchParams,
  type VenueFinderSearchState,
  type VenueFinderSort,
} from "@/lib/venue-finder-params";
import { VF_BTN_SECONDARY, VF_PAGE_BG } from "@/lib/venue-finder-cro";

import { track } from "@/lib/analytics";
import { VenueSearchContext } from "./venue-search-context";
import { BottomVenueCTA } from "./bottom-venue-cta";
import { QuickFilterRow } from "./quick-filter-row";
import { VenueFinderFilterDrawer } from "./venue-finder-filter-drawer";
import { VenueFinderHero } from "./venue-finder-hero";
import { VenueResultsHeader } from "./venue-results-header";
import { VenueResultCard } from "./venue-result-card";
import { VenueSearchPanel } from "./venue-search-panel";
import { VenueListRow } from "./venue-list-row";

type Props = {
  firstPage: Results;
  initial: VenueFinderSearchState;
};

function VenueFinderEmptyState({
  place,
  query,
  onClearQuery,
  onClearFilters,
  onBrowseAll,
  hasFilters,
}: {
  place: string;
  query?: string;
  onClearQuery?: () => void;
  onClearFilters?: () => void;
  onBrowseAll?: () => void;
  hasFilters?: boolean;
}) {
  const trimmed = query?.trim();
  return (
    <section
      className="mt-6 border-l-4 border-current bg-white p-6"
      aria-labelledby="empty-state-heading"
    >
      <h2 className="text-2xl font-semibold" id="empty-state-heading">
        {trimmed ? `No venues match “${trimmed}”` : "No matching examples"}
      </h2>
      <p className="my-3">
        {/\buckfield\b|^tn22/i.test(place || trimmed || "")
          ? "We haven’t checked a venue in Uckfield yet."
          : "Our pilot starts in Uckfield. We don’t have a checked listing for this search yet."}{" "}
        All the listings here are examples. Which place should we visit first?
      </p>
      <Link
        href="/submit-venue"
        className="inline-block bg-[var(--color-brand)] px-4 py-3 font-semibold text-white"
      >
        Suggest a place to check
      </Link>
      <div className="flex flex-wrap gap-x-6 font-semibold underline">
        {trimmed && (
          <button type="button" className="py-3" onClick={onClearQuery}>
            Clear search
          </button>
        )}
        {hasFilters && (
          <button type="button" className="py-3" onClick={onClearFilters}>
            Clear filters
          </button>
        )}
        <button type="button" className="py-3" onClick={onBrowseAll}>
          Browse all examples
        </button>
        <Link href="/ai-toolkit/venue-questions" className="py-3">
          Write a question to a venue
        </Link>
      </div>
    </section>
  );
}

function VenueFinderHistorySync({
  onSync,
}: {
  onSync: (state: VenueFinderSearchState) => void;
}) {
  useEffect(() => {
    const syncFromLocation = () => {
      const params = new URLSearchParams(window.location.search);
      onSync(parseVenueFinderSearchParams(params));
    };

    window.addEventListener("popstate", syncFromLocation);
    return () => window.removeEventListener("popstate", syncFromLocation);
  }, [onSync]);

  return null;
}

type MapPanelComponent =
  typeof import("./venue-finder-map-panel").VenueFinderMapPanel;

function VenueFinderInteractive({ firstPage, initial }: Props) {
  const resultsRef = useRef<HTMLElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const searchPanelRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState(initial.query);
  const [location, setLocation] = useState(initial.location);
  const [selectedFilters, setSelectedFilters] = useState<string[]>(
    initial.filters,
  );
  const [mapCenter, setMapCenter] = useState<VenueCoordinates | null>(
    initial.center ?? null,
  );
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const [geocoding, setGeocoding] = useState(false);
  const [geocodeError, setGeocodeError] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortBy, setSortBy] = useState<VenueFinderSort>(
    initial.sortBy === "Evidence confidence" ? initial.sortBy : "Best match",
  );
  const [viewMode, setViewMode] = useState<"grid" | "list" | "map">(
    initial.viewMode ?? "grid",
  );
  const [MapPanel, setMapPanel] = useState<MapPanelComponent | null>(null);
  const [mapPanelLoading, setMapPanelLoading] = useState(false);
  const restoreSlug = useRef("");

  useEffect(() => {
    const parsed = parseCoordinatePair(location);
    if (
      parsed ||
      !/^[a-z]{1,2}\d[a-z\d]?\s*\d[a-z]{2}$/i.test(location.trim())
    ) {
      return;
    }

    let cancelled = false;
    const timer = setTimeout(() => {
      if (cancelled) return;
      setGeocoding(true);
      setGeocodeError(null);
      fetch(`/api/geocode?q=${encodeURIComponent(location.trim())}`)
        .then((response) => (response.ok ? response.json() : null))
        .then((data: { lat?: number; lng?: number } | null) => {
          if (cancelled) return;
          if (!data?.lat || !data?.lng) {
            setGeocodeError(
              "We couldn’t find that town or postcode. Try another place name.",
            );
            setGeocoding(false);
            return;
          }
          setMapCenter({ lat: data.lat, lng: data.lng });
          setGeocodeError(null);
          setGeocoding(false);
        })
        .catch(() => {
          if (cancelled) return;
          setGeocodeError(
            "Location lookup failed. You can still search by venue name.",
          );
          setGeocoding(false);
        });
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [location]);

  const zeroResultsTracked = useRef(false);
  const searchEpoch = `${query}|${location}|${selectedFilters.join(",")}|${sortBy}|${viewMode}`;
  const [pageEpoch, setPageEpoch] = useState(searchEpoch);
  const [pageForEpoch, setPageForEpoch] = useState(initial.page ?? 1);
  if (pageEpoch !== searchEpoch) {
    setPageEpoch(searchEpoch);
    setPageForEpoch(1);
  }
  const requestKey = JSON.stringify(
    pageQuery({
      query,
      location,
      filters: selectedFilters,
      center: mapCenter ?? undefined,
      sortBy,
      page: pageForEpoch,
    }),
  );
  const [result, setResult] = useState(() => ({
    key: JSON.stringify(pageQuery(initial)),
    data: firstPage,
  }));
  const [failed, fail] = useState("");
  const pending = result.key !== requestKey;
  const error = failed === requestKey;
  const { venues: filtered, page, demos, total } = result.data;
  const isExplicitNoResults = !pending && total === 0;
  const paginated = filtered;
  useEffect(() => {
    if (!pending || error) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch("/api/venue-results", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: requestKey,
          signal: controller.signal,
        });
        if (!response.ok) throw new Error();
        const data: Results = await response.json();
        if (!controller.signal.aborted) setResult({ key: requestKey, data });
      } catch {
        if (!controller.signal.aborted) fail(requestKey);
      }
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [pending, error, requestKey]);
  useEffect(() => {
    if (pending || !restoreSlug.current) return;
    const link = document
      .getElementById("venue-" + restoreSlug.current)
      ?.querySelector("a");
    if (link) {
      link.focus();
      restoreSlug.current = "";
    }
  }, [pending, result]);
  const setPage = setPageForEpoch;

  const syncFromHistory = useCallback((state: VenueFinderSearchState) => {
    setQuery(state.query);
    setLocation(state.location);
    setSelectedFilters(state.filters);
    setMapCenter(state.center ?? null);
    setSortBy(
      state.sortBy === "Evidence confidence" ? state.sortBy : "Best match",
    );
    setViewMode(state.viewMode ?? "grid");
    setPageForEpoch(state.page ?? 1);
    setPageEpoch(
      `${state.query}|${state.location}|${state.filters.join(",")}|${state.sortBy === "Evidence confidence" ? state.sortBy : "Best match"}|${state.viewMode ?? "grid"}`,
    );
  }, []);

  useEffect(() => {
    // Consume incoming search links once. New searches never enter browser URLs.
    if (window.location.search)
      history.replaceState(history.state, "", locationPath());
    function locationPath() {
      return window.location.pathname + window.location.hash;
    }
    if (!window.location.hash.startsWith("#venue-")) return;
    try {
      const raw = sessionStorage.getItem("as:finder-return");
      if (!raw) return;
      const { state, slug, until } = JSON.parse(raw);
      if (until <= Date.now()) sessionStorage.removeItem("as:finder-return");
      if (
        until > Date.now() &&
        "#venue-" + slug === window.location.hash &&
        Array.isArray(state?.filters)
      ) {
        restoreSlug.current = slug;
        const frame = requestAnimationFrame(() => syncFromHistory(state));
        return () => cancelAnimationFrame(frame);
      }
    } catch {
      /* storage is optional */
    }
  }, [syncFromHistory]);

  useEffect(() => {
    if (!isExplicitNoResults) {
      zeroResultsTracked.current = false;
      return;
    }
    if (zeroResultsTracked.current) return;
    zeroResultsTracked.current = true;
    track("search_zero_results", {
      has_query: Boolean(query.trim()),
      has_filters: selectedFilters.length > 0,
    });
  }, [isExplicitNoResults, query, selectedFilters.length]);

  const totalPages = Math.max(1, Math.ceil(total / VENUES_PER_PAGE));
  const activeSelectedSlug =
    selectedSlug && filtered.some((venue) => venue.slug === selectedSlug)
      ? selectedSlug
      : null;
  const toggleFilter = useCallback((key: string) => {
    setSelectedFilters((prev) =>
      prev.includes(key) ? prev.filter((f) => f !== key) : [...prev, key],
    );
  }, []);

  const clearFilters = useCallback(() => {
    setSelectedFilters([]);
  }, []);

  const clearAllSearch = useCallback(() => {
    setQuery("");
    setLocation("");
    setSelectedFilters([]);
    setMapCenter(null);
    setSortBy("Best match");
    setPageForEpoch(1);
    setLocationError(null);
    setGeocodeError(null);
  }, []);

  const handleSearch = useCallback(() => {
    const hasContext = hasVenueFinderSearchContext({
      query,
      location,
      filters: selectedFilters,
      center: mapCenter ?? undefined,
    });
    track("search_submitted", {
      has_query: Boolean(query.trim()),
      has_filters: selectedFilters.length > 0,
      result_count: total,
    });
    if (total === 0 && hasContext) {
      track("search_zero_results", {
        has_query: Boolean(query.trim()),
        has_filters: selectedFilters.length > 0,
      });
    }
    resultsRef.current?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "start",
    });
  }, [total, location, mapCenter, query, selectedFilters]);

  const handleChangeLocation = useCallback(() => {
    searchPanelRef.current?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "center",
    });
    const input = searchPanelRef.current?.querySelector<HTMLInputElement>(
      "input[name='location']",
    );
    input?.focus();
  }, []);

  const handleOpenFullMap = useCallback(() => {
    mapRef.current?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "start",
    });
  }, []);

  const handleLoadMapPanel = useCallback(() => {
    if (MapPanel || mapPanelLoading) return;
    setMapPanelLoading(true);
    import("./venue-finder-map-panel")
      .then((mod) => setMapPanel(() => mod.VenueFinderMapPanel))
      .catch(() =>
        setLocationError(
          "The map could not load. Use Grid or List, or try again.",
        ),
      )
      .finally(() => setMapPanelLoading(false));
  }, [MapPanel, mapPanelLoading]);

  const searchState = useMemo(
    () => ({
      query,
      location,
      filters: selectedFilters,
      center: mapCenter ?? undefined,
      sortBy,
      page,
      viewMode,
    }),
    [query, location, selectedFilters, mapCenter, sortBy, page, viewMode],
  );
  const hasSearchContext = hasVenueFinderSearchContext(searchState);

  return (
    <VenueSearchContext.Provider value={searchState}>
      <div className={`vf-page min-h-screen ${VF_PAGE_BG}`}>
        <VenueFinderHero />

        <div ref={searchPanelRef}>
          <VenueSearchPanel
            query={query}
            location={location}
            locationError={locationError ?? geocodeError}
            onQueryChange={setQuery}
            onLocationChange={(value) => {
              setLocation(value);
              setGeocoding(false);
              setGeocodeError(null);
              const parsed = parseCoordinatePair(value);
              if (parsed) {
                setMapCenter(parsed);
                setGeocodeError(null);
                setGeocoding(false);
                return;
              }
              setMapCenter(null);
              if (!value.trim()) {
                setMapCenter(null);
                setGeocodeError(null);
                setGeocoding(false);
              }
            }}
            onSearch={handleSearch}
          />
        </div>

        <QuickFilterRow
          selectedFilters={selectedFilters}
          onToggleFilter={toggleFilter}
          onOpenMoreFilters={() => setFiltersOpen(true)}
        />

        <section
          ref={resultsRef}
          className="mx-auto grid field-wrap gap-4 py-5"
        >
          <div className="order-2 space-y-6 lg:order-1">
            <section
              id="venue-results"
              aria-labelledby="venue-results-heading"
              aria-busy={geocoding || (pending && !error)}
            >
              {pending ? (
                <div id="venue-results-heading" role="status">
                  {error ? (
                    <button
                      type="button"
                      className="min-h-11 underline"
                      onClick={() => fail("")}
                    >
                      Search failed. Try again
                    </button>
                  ) : (
                    "Updating examples…"
                  )}
                </div>
              ) : (
                <>
                  <VenueResultsHeader
                    resultCount={total}
                    demoCount={demos}
                    locating={false}
                    geocoding={geocoding}
                    location={location}
                    query={query}
                    hasSearchContext={hasSearchContext}
                    selectedFilters={selectedFilters}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    onRemoveFilter={toggleFilter}
                    onChangeLocation={handleChangeLocation}
                    onClearAll={clearAllSearch}
                    viewMode={viewMode}
                    onViewModeChange={(mode) => {
                      setViewMode(mode);
                      if (mode === "map") handleLoadMapPanel();
                    }}
                  />

                  {total ? (
                    <>
                      {viewMode !== "map" && (
                        <ul
                          className={
                            viewMode === "grid"
                              ? "mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-2"
                              : "mt-6 flex flex-col gap-4"
                          }
                        >
                          {paginated.map((venue, index) =>
                            viewMode === "grid" ? (
                              <VenueResultCard
                                key={venue.slug}
                                venue={venue}
                                index={index}
                                userCenter={mapCenter}
                                selected={activeSelectedSlug === venue.slug}
                                onSelect={() => {
                                  setSelectedSlug(venue.slug);
                                  setViewMode("map");
                                  handleLoadMapPanel();
                                }}
                              />
                            ) : (
                              <li key={venue.slug}>
                                <VenueListRow
                                  venue={venue}
                                  userCenter={mapCenter}
                                  selected={activeSelectedSlug === venue.slug}
                                  onSelect={() => {
                                    setSelectedSlug(venue.slug);
                                    setViewMode("map");
                                    handleLoadMapPanel();
                                  }}
                                />
                              </li>
                            ),
                          )}
                        </ul>
                      )}

                      {totalPages > 1 ? (
                        <nav
                          className="mt-8 flex flex-wrap items-center justify-between gap-3"
                          aria-label="Venue results pages"
                        >
                          <p className="text-sm text-muted">
                            Showing {(page - 1) * VENUES_PER_PAGE + 1}–
                            {Math.min(page * VENUES_PER_PAGE, total)} of {total}
                          </p>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              className={VF_BTN_SECONDARY}
                              disabled={page <= 1}
                              onClick={() =>
                                setPage((current) => Math.max(1, current - 1))
                              }
                            >
                              Previous
                            </button>
                            <button
                              type="button"
                              className={VF_BTN_SECONDARY}
                              disabled={page >= totalPages}
                              onClick={() =>
                                setPage((current) =>
                                  Math.min(totalPages, current + 1),
                                )
                              }
                            >
                              Next
                            </button>
                          </div>
                        </nav>
                      ) : null}
                    </>
                  ) : (
                    <VenueFinderEmptyState
                      place={location}
                      query={isExplicitNoResults ? query : undefined}
                      hasFilters={selectedFilters.length > 0}
                      onClearQuery={() => setQuery("")}
                      onClearFilters={clearFilters}
                      onBrowseAll={clearAllSearch}
                    />
                  )}
                </>
              )}
            </section>
          </div>

          {!pending && total > 0 && viewMode === "map" ? (
            <aside
              className="order-3 space-y-6"
              aria-label="Map and visit planner"
            >
              <div ref={mapRef}>
                {MapPanel ? (
                  <MapPanel
                    venues={filtered}
                    locationLabel={location}
                    selectedSlug={activeSelectedSlug}
                    mapCenter={mapCenter}
                    onSelectVenue={setSelectedSlug}
                    onOpenFullMap={handleOpenFullMap}
                    mapEnabledByDefault
                  />
                ) : (
                  <div className="rounded-[2rem] border border-border bg-background-2 p-5 shadow-sm">
                    <div className="mb-4">
                      <h2 className="text-xl font-semibold tracking-[-0.03em] text-heading">
                        Explore on map
                      </h2>
                      <p className="mt-1 text-xs text-muted">
                        {location.trim() || "UK venues"}
                      </p>
                    </div>
                    <div className="flex min-h-[280px] flex-col items-center justify-center rounded-lg bg-gradient-to-br from-background-2 to-verified-pale px-6 text-center">
                      <p className="text-sm font-semibold text-heading">
                        Interactive map
                      </p>
                      <p className="mt-2 max-w-xs text-sm leading-6 text-muted">
                        Load the map to explore venue markers near your search.
                      </p>
                      <button
                        type="button"
                        className={`${VF_BTN_SECONDARY} mt-5`}
                        onClick={handleLoadMapPanel}
                        disabled={mapPanelLoading}
                      >
                        {mapPanelLoading ? "Loading map…" : "Load map"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </aside>
          ) : null}
        </section>

        <p className="field-wrap py-6">
          <Link href="/ask" className="underline">
            Help choosing access filters
          </Link>
        </p>
        <BottomVenueCTA />

        <VenueFinderFilterDrawer
          open={filtersOpen}
          onOpenChange={setFiltersOpen}
          selectedFilters={selectedFilters}
          onToggleFilter={toggleFilter}
          onClearFilters={clearFilters}
        />

        <VenueFinderHistorySync onSync={syncFromHistory} />
      </div>
    </VenueSearchContext.Provider>
  );
}

export function VenueFinderClient({ firstPage, initial }: Props) {
  return <VenueFinderInteractive firstPage={firstPage} initial={initial} />;
}
