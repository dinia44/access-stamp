"use client";
import { VENUE_FINDER_QUICK_FILTERS } from "@/lib/venue-finder-cro";
export function QuickFilterRow({
  selectedFilters,
  onToggleFilter,
  onOpenMoreFilters,
}: {
  selectedFilters: string[];
  onToggleFilter: (key: string) => void;
  onOpenMoreFilters: () => void;
}) {
  const extra = selectedFilters.filter(
    (k) => !VENUE_FINDER_QUICK_FILTERS.slice(0, 3).some((f) => f.key === k),
  ).length;
  return (
    <section
      className="finder-strip field-wrap"
      aria-label="Quick access filters"
    >
      {VENUE_FINDER_QUICK_FILTERS.slice(0, 3).map(({ label, key }) => (
        <button
          type="button"
          key={key}
          aria-pressed={selectedFilters.includes(key)}
          onClick={() => onToggleFilter(key)}
        >
          {label}
        </button>
      ))}
      <button type="button" aria-haspopup="dialog" onClick={onOpenMoreFilters}>
        More filters <span aria-hidden="true">{extra || "+"}</span>
      </button>
    </section>
  );
}
