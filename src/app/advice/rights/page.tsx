import type { Metadata } from "next";
import Link from "next/link";
import { RightsCommonIssuesGrid } from "@/components/advice/rights-common-issues-grid";
import { RightsEssentials } from "@/components/advice/rights-essentials";
import { RightsGuidesExplorer } from "@/components/advice/rights-guides-explorer";
import { RightsPocketCards } from "@/components/advice/rights-pocket-cards";
import { RightsSituationPaths } from "@/components/advice/rights-situation-paths";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PageLayout } from "@/components/page-layout";
import { SetChatContext } from "@/components/chat/set-context";
import { getAdviceArticles } from "@/lib/content/advice";
import { adviceCategoryMetadata } from "@/lib/seo/advice-categories";

export const metadata: Metadata = adviceCategoryMetadata("rights");

const START_HERE = [
  "Name the barrier: what is harder for you than it should be, and where does it happen?",
  "Decide what you need: a change to process, equipment, communication, timing, or access?",
  "Put it in writing: short, dated, and with a clear request and reasonable deadline.",
  "Keep a one-page timeline: who you spoke to, what was promised, and what actually happened.",
  "If you are unsafe or in crisis, use urgent NHS or emergency routes first, then document.",
];

const TRUSTED_LINKS = [
  { label: "Citizens Advice", href: "https://www.citizensadvice.org.uk/" },
  { label: "Acas (workplace)", href: "https://www.acas.org.uk/" },
  {
    label: "Equality and Human Rights Commission",
    href: "https://www.equalityhumanrights.com/",
  },
  {
    label: "Equality Advisory and Support Service (EASS)",
    href: "https://www.equalityadvisoryservice.com/",
  },
  { label: "Legal aid checker", href: "https://www.gov.uk/check-legal-aid" },
] as const;

const URGENT = [
  {
    label: "Urgent mental health help (NHS)",
    href: "https://www.nhs.uk/nhs-services/mental-health-services/get-urgent-help-for-mental-health/",
  },
  {
    label: "Samaritans",
    href: "https://www.samaritans.org/how-we-can-help/contact-samaritan/",
  },
  { label: "Emergency: 999", href: "https://www.gov.uk/contact-police" },
] as const;

export default async function RightsPage() {
  const articles = (await getAdviceArticles()).filter(
    (a) => a.categorySlug === "rights",
  );
  return (
    <PageLayout stack="relaxed">
      <SetChatContext page={{ kind: "advice" }} />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Guides", href: "/advice" },
          { label: "Rights" },
        ]}
      />
      <header className="index-head" id="rights-top">
        <p className="field-label">Guide index &nbsp; / &nbsp; Your rights</p>
        <h1>What’s gone wrong?</h1>
        <p>
          Find a guide on benefits, access, delays or complaints. Get specialist
          advice for a claim or urgent safeguarding concern.
        </p>
        <nav aria-label="Rights shortcuts">
          <a href="#rights-guides">All rights guides ↓</a>{" "}
          <a href="#rights-tracks">Choose by situation ↓</a>{" "}
          <a href="#rights-essentials">Rights explained ↓</a>
        </nav>
      </header>
      <section id="rights-guides" className="scroll-mt-28">
        <h2 className="mb-4 text-2xl font-semibold">All rights guides</h2>
        <RightsGuidesExplorer articles={articles} />
      </section>
      <div className="rights-index">
        <details id="rights-tracks">
          <summary>Choose by situation</summary>
          <RightsSituationPaths />
          <RightsCommonIssuesGrid />
        </details>
        <details id="rights-essentials">
          <summary>Rights explained</summary>
          <RightsEssentials />
        </details>
        <details>
          <summary>Start a record</summary>
          <ol className="list-decimal space-y-3 pl-6">
            {START_HERE.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </details>
        <details>
          <summary>Cards you can show</summary>
          <RightsPocketCards />
        </details>
        <h2 className="mt-6 text-xl font-semibold">Advice and urgent help</h2>
        <nav aria-label="Independent services">
          {[...TRUSTED_LINKS, ...URGENT].map((u) => (
            <a key={u.href} href={u.href}>
              {u.label}
            </a>
          ))}
        </nav>
        <nav aria-label="Related topics">
          <Link href="/advice/cars">Cars and parking</Link>
          <Link href="/advice/equipment">Equipment</Link>
          <Link href="/advice/new-to-disability">New to disability</Link>
          <a href="#rights-top">Back to index ↑</a>
        </nav>
      </div>
    </PageLayout>
  );
}
