import { queryVenuePage } from "@/lib/venue-query.server";
import type { Query } from "@/lib/venue-page";

const isList = (v: unknown) =>
  Array.isArray(v) &&
  v.length <= 500 &&
  v.every((x) => typeof x === "string" && x.length <= 150);
export async function POST(request: Request) {
  const data = await request.json().catch(() => null);
  if (
    !data ||
    typeof data.query !== "string" ||
    typeof data.location !== "string" ||
    data.query.length > 300 ||
    data.location.length > 180 ||
    !isList(data.filters) ||
    (data.nearby !== undefined && !isList(data.nearby)) ||
    !Number.isSafeInteger(data.page) ||
    !["Best match", "Evidence confidence", "Distance"].includes(data.sortBy)
  ) {
    return new Response("Invalid search", { status: 400 });
  }
  const { query, location, filters, page, sortBy, nearby }: Query = data;
  return Response.json(
    queryVenuePage({ query, location, filters, page, sortBy, nearby }),
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
