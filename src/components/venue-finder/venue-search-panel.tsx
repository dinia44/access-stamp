"use client";

import { TextInput } from "@/components/ui/TextInput";
import { VF_BTN_PRIMARY } from "@/lib/venue-finder-cro";

type Props = {
  query: string;
  location: string;

  locationError?: string | null;
  onQueryChange: (value: string) => void;
  onLocationChange: (value: string) => void;
  onSearch: () => void;
};

export function VenueSearchPanel({
  query,
  location,

  locationError,
  onQueryChange,
  onLocationChange,
  onSearch,
}: Props) {
  return (
    <div className="field-wrap finder-form">
      <div>
        <form
          role="search"
          aria-label="Search accessible venues"
          onSubmit={(e) => {
            e.preventDefault();
            onSearch();
          }}
        >
          <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <TextInput
              name="q"
              label="Venue name or category"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="e.g. Harbour Kitchen or café"
              autoComplete="off"
              className="h-12 rounded-none border-current px-3 text-base focus:border-[var(--color-primary)] focus:ring-[var(--color-primary)]/15"
            />

            <TextInput
              name="location"
              label="Town or postcode"
              value={location}
              onChange={(e) => onLocationChange(e.target.value)}
              placeholder="e.g. Liverpool or L1"
              autoComplete="postal-code"
              error={locationError ?? undefined}
              className="h-12 rounded-none border-current px-3 text-base focus:border-[var(--color-primary)] focus:ring-[var(--color-primary)]/15"
            />

            <button
              type="submit"
              className={`${VF_BTN_PRIMARY} h-12 w-full whitespace-nowrap lg:w-auto`}
            >
              Search examples →
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
