import Link from "next/link";
export function VenueFinderHero() {
  return (
    <header className="finder-lead field-wrap">
      <div>
        <p className="field-label">Uckfield &nbsp; / &nbsp; Pilot</p>
        <h1>Explore example venues</h1>
      </div>
      <p>
        Try the search with sample listings. None are verified for a visit.{" "}
        <Link href="/submit-venue">Suggest a place to check</Link>
      </p>
    </header>
  );
}
