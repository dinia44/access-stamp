import { getVenueBySlug } from "@/data/venues";
import { sendTransactionalEmail } from "@/lib/email/send";

export async function POST(request: Request) {
  const data = await request.json().catch(() => null);
  const venue = typeof data?.slug === "string" && getVenueBySlug(data.slug);
  const invalid = () =>
    Response.json(
      {
        error:
          "Choose a venue and include the feature, date and proposed correction.",
      },
      { status: 400 },
    );
  if (
    !venue ||
    typeof data.feature !== "string" ||
    !data.feature.trim() ||
    data.feature.length > 100 ||
    typeof data.change !== "string" ||
    !data.change.trim() ||
    data.change.length > 1500 ||
    typeof data.checked !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(data.checked) ||
    !Number.isFinite(Date.parse(data.checked)) ||
    new Date(data.checked).toISOString().slice(0, 10) !== data.checked ||
    data.checked > new Date().toISOString().slice(0, 10)
  )
    return invalid();
  const reference =
    "AS-" + crypto.randomUUID().slice(0, 12).replace("-", "").toUpperCase();
  const sent = await sendTransactionalEmail({
    subject: "Venue correction " + reference + " · " + venue.name,
    text: [
      reference,
      venue.slug,
      venue.name,
      venue.town,
      "Feature: " + data.feature,
      "Date checked: " + data.checked,
      "Reported correction: " + data.change,
    ].join("\n"),
  });
  if (!sent.ok || sent.skipped)
    return Response.json(
      {
        error:
          "Delivery unavailable. Your entries are still here. Use the email link below.",
      },
      { status: 503 },
    );
  return Response.json(
    { reference },
    { headers: { "Cache-Control": "no-store" } },
  );
}
