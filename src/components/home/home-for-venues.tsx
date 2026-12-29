import { ButtonLink } from "@/components/ui/ButtonLink";
import { PageContainer } from "@/components/layout/PageContainer";
import { HOME_SECTION_ALT } from "@/components/home/home-theme";
import { suggestVenueMailto } from "@/lib/venue-submission";

export function HomeForVenues() {
  return (
    <section className={HOME_SECTION_ALT} aria-labelledby="for-venues-heading">
      <PageContainer>
        <div className="relative overflow-hidden rounded-lg border border-[#627d71]/50 bg-gradient-to-br from-[#cff6e1] via-[#e2f1e9] to-white text-[#092e28] shadow-xl shadow-[#07483c]/10">
          <div
            className="pointer-events-none absolute inset-0 opacity-50"
            aria-hidden
            style={{
              background: "radial-gradient(circle at 80% 20%, rgba(7,72,60,0.1), transparent 50%)",
            }}
          />
          <div className="relative grid gap-8 p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:p-12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#07483c]">For venues</p>
              <h2 id="for-venues-heading" className="mt-3 text-3xl font-bold tracking-[-0.03em] text-[#092e28]">
                Help visitors know what to expect
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-[#092e28]">
                Share clearer access information, list your venue on Access Stamp, or work with us to improve how your
                venue describes step-free routes, toilets, parking and staff support.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:flex-col">
              <ButtonLink href="/submit-venue" aria-label="List your venue on Access Stamp">
                List your venue
              </ButtonLink>
              <ButtonLink href={suggestVenueMailto()} variant="ghost" aria-label="Email Access Stamp to suggest a venue">
                Suggest a venue by email
              </ButtonLink>
              <ButtonLink href="/ai-toolkit/venue-questions" variant="ghost" aria-label="Open venue access checklist">
                Venue access checklist
              </ButtonLink>
            </div>
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
