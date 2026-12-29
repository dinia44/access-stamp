"use client";

import { createContext, useContext, type ComponentProps } from "react";
import Link from "next/link";

import type { VenueFinderSearchState } from "@/lib/venue-finder-params";
export const VenueSearchContext = createContext<VenueFinderSearchState | null>(
  null,
);

export function VenueReportLink({
  slug,
  fit,
  ...props
}: Omit<ComponentProps<typeof Link>, "href"> & {
  slug: string;
  fit?: boolean;
}) {
  const search = useContext(VenueSearchContext);
  return (
    <Link
      {...props}
      href={`/venue/${slug}${fit ? "#venue-fit" : ""}`}
      onClick={(e) => {
        props.onClick?.(e);
        if (!search || e.defaultPrevented) return;
        try {
          sessionStorage.setItem(
            "as:finder-return",
            JSON.stringify({ slug, state: search, until: Date.now() + 900000 }),
          );
          history.replaceState(
            history.state,
            "",
            "/venue-finder#venue-" + slug,
          );
        } catch {
          /* A clean public link still works if storage is blocked. */
        }
      }}
    />
  );
}
