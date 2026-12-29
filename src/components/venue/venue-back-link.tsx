"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function VenueBackLink() {
  const slug = usePathname().split("/").pop();
  return (
    <Link
      href={"/venue-finder#venue-" + slug}
      className="inline-flex min-h-11 items-center text-sm font-semibold text-blue"
    >
      Back to search →
    </Link>
  );
}
