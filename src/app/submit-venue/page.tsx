import Link from "next/link";
import { Container } from "@/components/container";
import { SubmitVenueForm } from "@/components/submit-venue-form";
import { SAMPLE_VENUES } from "@/lib/mock-data";
export default async function SubmitVenuePage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = searchParams ? await searchParams : {};
  const venue = SAMPLE_VENUES.find((v) => v.slug === params.suggested);
  return (
    <Container className="max-w-3xl py-8">
      <h1 className="text-4xl font-bold">Which place should we check?</h1>
      <p className="my-4 max-w-prose">
        Suggest a place you visit or tell us about a venue you run. Use public
        venue details and leave out personal health information.
      </p>
      <SubmitVenueForm defaultVenueName={venue?.name} />
      <p className="mt-6 max-w-prose text-sm">
        Our team reviews suggestions before publication. A submission does not
        guarantee a listing or verify a venue. We keep details while listed and
        for up to 24 months after removal or rejection.{" "}
        <Link className="underline" href="/legal/privacy">
          Privacy and deletion requests
        </Link>
      </p>
    </Container>
  );
}
