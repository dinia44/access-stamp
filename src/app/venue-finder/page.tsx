import { SetChatContext } from "@/components/chat/set-context";
import { VenueFinderClient } from "@/components/venue-finder/venue-finder-client";
import { queryVenuePage } from "@/lib/venue-query.server";
import { pageQuery } from "@/lib/venue-page";
import { parseVenueFinderSearchParams } from "@/lib/venue-finder-params";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function VenueFinderPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const initial = parseVenueFinderSearchParams(params);

  // No proximity ranking until the pilot has real venues.
  if (initial.sortBy !== "Evidence confidence") initial.sortBy = "Best match";
  if (!params.view) initial.viewMode = "list";

  return (
    <>
      <SetChatContext page={{ kind: "venue-finder" }} />
      <VenueFinderClient
        firstPage={queryVenuePage(pageQuery(initial))}
        initial={initial}
      />
    </>
  );
}
