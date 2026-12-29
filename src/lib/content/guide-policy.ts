import { quickAnswers } from "../guide-content/quick-answers";
import type { AdviceArticle, AdviceNation } from "./types";
import { GUIDE_OFFICIAL_LINKS_BY_SLUG } from "../guide-content/guide-official-links-by-slug";

const replacements: Record<string, string> = {
  "https://www.nhs.uk/nhs-services/advocacy-services/":
    "https://www.nhs.uk/social-care-and-support/help-from-social-services-and-charities/someone-to-speak-up-for-you-advocate/",
  "https://www.nhs.uk/nhs-services/healthcare-for-people-with-disabilities/nhs-continuing-healthcare/":
    "https://www.nhs.uk/social-care-and-support/money-work-and-benefits/nhs-continuing-healthcare/",
  "https://www.nhs.uk/nhs-services/hospitals/how-to-complain/":
    "https://www.england.nhs.uk/contact-us/feedback-and-complaints/complaint/",
  "https://www.nhs.uk/nhs-services/hospitals/how-to-complain-to-the-nhs/":
    "https://www.england.nhs.uk/contact-us/feedback-and-complaints/complaint/",
  "https://www.nhs.uk/service-search/other-health-services/wheelchair-services/":
    "https://www.nhs.uk/social-care-and-support/care-services-equipment-and-care-homes/walking-aids-wheelchairs-and-mobility-scooters/",
  "https://www.nhs.uk/conditions/wheelchair-services/":
    "https://www.nhs.uk/social-care-and-support/care-services-equipment-and-care-homes/walking-aids-wheelchairs-and-mobility-scooters/",
  "https://www.nhs.uk/conditions/social-care-and-support-guide/care-services-equipment-and-care-homes/wheelchair-services/":
    "https://www.nhs.uk/social-care-and-support/care-services-equipment-and-care-homes/walking-aids-wheelchairs-and-mobility-scooters/",
  "https://www.nhs.uk/nhs-services/prescriptions-and-pharmacies/wheelchairs-and-mobility-equipment/":
    "https://www.nhs.uk/social-care-and-support/care-services-equipment-and-care-homes/walking-aids-wheelchairs-and-mobility-scooters/",
  "https://www.nhs.uk/nhs-services/hospitals/how-to-get-an-advocate/":
    "https://www.nhs.uk/social-care-and-support/help-from-social-services-and-charities/someone-to-speak-up-for-you-advocate/",
};
const scope = new Map<string, AdviceNation[]>();
function limit(nations: AdviceNation[], slugs: string) {
  for (const slug of slugs.split(" ")) scope.set(slug, nations);
}
// Conservative publication limits, not a claim that other nations lack equivalent help.
limit(
  ["England"],
  "ehc-plan-basics request-ehcp-needs-assessment school-reasonable-adjustments reasonable-adjustments-at-school transport-to-education care-act-assessments-and-eligibility care-needs-assessment-social-services carers-assessment-request-guide advocacy-social-care-complaints-and-ombudsman advocacy nhs-complaints nhs-wheelchair-services nhs-wheelchair-services-equipment continuing-healthcare-chc nhs-continuing-healthcare-chc-screening prescription-exemptions gp-access equipment-through-social-services housing-register council-housing-priority respite dfg disabled-facilities-grant-home-adaptations personal-budgets-and-direct-payments carers-allowance carers-allowance-application-guide",
);
limit(
  ["England", "Wales"],
  "pip-in-plain-english pip-renewal-form-what-to-write pip-mandatory-reconsideration pip-tribunal-appeal-guide pip-reporting-change-of-circumstances dla-for-children-claim-guide attendance-allowance attendance-allowance-application-guide",
);
limit(
  ["England", "Wales", "Scotland"],
  "access-to-work access-to-work-basics access-to-work-application-walkthrough access-to-work-what-employer-pays-vs-grant reasonable-adjustments-at-work reasonable-adjustments-at-work-full-guide reasonable-adjustments reasonable-adjustments-you-can-ask-for equality-act eass disability-discrimination-and-grievances book-train-assistance-passenger-assist uc-lcwra universal-credit-lcwra-work-capability",
);

export function prepareGuides(articles: AdviceArticle[]): AdviceArticle[] {
  return articles
    .filter((a) => !a.editorialStatus || a.editorialStatus === "published")
    .map((a) => {
      const links = new Map<string, { label: string; href: string }>();
      for (const link of [
        ...a.sections.flatMap((s) => (s.type === "links" ? s.items : [])),
        ...(GUIDE_OFFICIAL_LINKS_BY_SLUG[a.slug] ?? []),
      ]) {
        const href = replacements[link.href] ?? link.href;
        if (/^https:\/\//i.test(href))
          links.set(href, { href, label: link.label });
      }
      const sections = a.sections.flatMap((s) => {
        if (s.type !== "links") return [s] as typeof a.sections;
        const items = s.items.filter((l) => l.href.startsWith("/"));
        return items.length ? [{ ...s, items }] : [];
      });
      if (links.size)
        sections.push({ type: "links", items: [...links.values()] });
      const assigned = scope.get(a.slug);
      const nations =
        assigned && Array.isArray(a.nations)
          ? assigned.filter((n) => a.nations?.includes(n))
          : (assigned ?? a.nations);
      return {
        ...a,
        quickAnswer:
          a.quickAnswer?.trim() && !a.quickAnswer.endsWith("…")
            ? a.quickAnswer
            : quickAnswers[a.slug],
        nations,
        sections,
      };
    });
}
