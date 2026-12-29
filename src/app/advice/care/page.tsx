/**
 * Care & Support hub — URL: /advice/care
 *
 * Article bodies: `src/lib/care-articles-detail.ts` and `src/lib/care-pa-employer-sections.ts`.
 * Legacy seeds: `src/lib/advice-extra-seeds.ts` (non-care topics). Each `slug` becomes `/advice/[slug]`.
 *
 * Edit this file for hub layout only: quick actions, featured slugs, pathways, scenarios, related links.
 * Slugs here must match articles in mock-data (run `npm run build` after adding articles).
 */
import type { Metadata } from "next";
import Link from "next/link";
import { AdviceCategoryGuideList } from "@/components/advice/advice-category-guide-list";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Container } from "@/components/container";
import { Button, Card } from "@/components/ui";
import { SetChatContext } from "@/components/chat/set-context";
import { getAdviceArticles } from "@/lib/content/advice";
import { adviceCategoryMetadata } from "@/lib/seo/advice-categories";

const PATHWAYS = [
  {
    title: "Assessment & eligibility",
    desc: "Wellbeing outcomes, delays, and how to prepare evidence that reflects real life at home.",
    href: "/advice/care-act-assessments-and-eligibility",
  },
  {
    title: "Money & direct payments",
    desc: "Control over spend, payroll, insurance, and back-up plans when funding does not stretch.",
    href: "/advice/personal-budgets-and-direct-payments",
  },
  {
    title: "Employing & managing PAs",
    desc: "Mock job adverts, person specs, interview scorecards, induction forms, timesheets — plus safer recruitment and ending unsafe care.",
    href: "/advice/employing-a-personal-assistant-basics",
  },
  {
    title: "Crisis, safeguarding & discharge",
    desc: "When packages collapse, hospitals discharge too fast, or harm risk appears.",
    href: "/advice/when-care-plans-break-down",
  },
] as const;

const MORE_TOPICS = [
  {
    title: "Respite & funded breaks",
    desc: "Replacement care, waiting lists, and naming burnout before it becomes emergency.",
    href: "/advice/respite-carer-breaks-and-funded-support",
  },
  {
    title: "Advocacy & escalation",
    desc: "Complaints stages, LGSCO, and getting support to participate fairly.",
    href: "/advice/advocacy-social-care-complaints-and-ombudsman",
  },
  {
    title: "Agency churn & continuity",
    desc: "Handovers that actually transfer hoist plans, meds context, and triggers.",
    href: "/advice/continuity-when-agency-or-worker-changes",
  },
  {
    title: "Informal carers",
    desc: "Carer’s assessments, breaks, and trade-offs with benefits like Carer’s Allowance.",
    href: "/advice/informal-carers-assessment-and-support",
  },
] as const;

const SCENARIOS = [
  {
    title: "You’re waiting months for assessment",
    body: "Delays can leave you doing unsafe levels of care. Document risk, ask for interim measures, and use advocacy if you cannot navigate the process alone.",
    href: "/advice/care-act-assessments-and-eligibility",
    cta: "Assessment & delays guide",
  },
  {
    title: "Your PA or agency walked away",
    body: "Sudden gaps need temporary cover and clear escalation to commissioning. A written summary of routines buys time.",
    href: "/advice/continuity-when-agency-or-worker-changes",
    cta: "Continuity guide",
  },
  {
    title: "Hospital wants to discharge before care is ready",
    body: "Unsafe discharge is a known failure mode. Get the gap in writing, involve safeguarding if harm is likely, and copy relevant NHS teams.",
    href: "/advice/when-care-plans-break-down",
    cta: "Care breakdown guide",
  },
  {
    title: "The unpaid carer is burning out",
    body: "Ask for a carer’s assessment, explore respite, and check benefits rules — exhaustion is a safety issue for everyone in the home.",
    href: "/advice/informal-carers-assessment-and-support",
    cta: "Informal carers guide",
  },
] as const;

const PAPERWORK_HABITS = [
  "After every phone call, email a three-line summary: what was agreed, by whom, by when.",
  "Keep a dated record of what you asked for and the reply.",
  "Store care plans, medication charts, and hoist instructions where relief carers can find them.",
  "Keep a record of unsafe conditions when it is safe to do so.",
];

/** Avoid stale CDN/HTML cache hiding fresh deploys of this hub. */
export const dynamic = "force-dynamic";

/** Distinct tab title — if you still see only “Access Stamp”, you’re not on the latest deployment URL. */
export const metadata: Metadata = adviceCategoryMetadata("care");

export default async function CarePage() {
  const articles = (await getAdviceArticles())
    .filter((a) => a.categorySlug === "care")
    .sort((a, b) => a.title.localeCompare(b.title));
  return (
    <div className="bg-background" data-access-stamp-care-hub="expanded">
      <SetChatContext page={{ kind: "advice" }} />
      <Container className="py-10">
        <div className="space-y-10">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Advice Hub", href: "/advice" },
              { label: "Care & Support" },
            ]}
          />

          <header className="index-head" id="care-start">
            <p className="field-label">Care and support</p>
            <h1>Arranging care at home</h1>
            <p>
              Find help with assessments, budgets and employing personal
              assistants. These guides focus on England. Check the rules for
              your nation.
            </p>
            <nav aria-label="Care guide shortcuts">
              <a href="#care-guides">All care guides ↓</a>
              <a href="#care-admin">Paperwork ↓</a>
              <a href="/api/downloads/pa-recruitment-pack/pdf">
                PA recruitment pack (PDF)
              </a>
            </nav>
          </header>
          <section className="topic-index border-l-4 border-current bg-white px-5 py-4">
            <h2>Has your care fallen through?</h2>
            <Link href="/advice/when-care-plans-break-down">
              My care plan has broken down →
            </Link>
            <Link href="/advice/continuity-when-agency-or-worker-changes">
              My agency or PA has changed →
            </Link>
            <Link href="/advice/emergency">I need urgent help →</Link>
          </section>
          <section className="topic-index">
            <h2>Finding and organising support</h2>
            {[...PATHWAYS, ...MORE_TOPICS]
              .filter((t) => !t.href.match(/break-down|continuity-/))
              .map((t) => (
                <Link key={t.href} href={t.href}>
                  <span>
                    {t.title}
                    <small>{t.desc}</small>
                  </span>
                  <span aria-hidden>→</span>
                </Link>
              ))}
          </section>
          <details className="border-t border-current">
            <summary className="cursor-pointer py-4 text-xl font-semibold">
              Common situations
            </summary>
            <div className="topic-index">
              {SCENARIOS.map((s) => (
                <Link key={s.title} href={s.href}>
                  <span>
                    {s.title}
                    <small>{s.body}</small>
                  </span>
                  <span aria-hidden>→</span>
                </Link>
              ))}
            </div>
          </details>
          <section id="care-admin" className="scroll-mt-28">
            <h2 className="text-2xl font-semibold">Care paperwork</h2>
            <ul className="my-4 list-disc space-y-2 pl-5">
              {PAPERWORK_HABITS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
          <Card className="border border-border bg-background-2 p-5 sm:p-6">
            <div className="text-sm font-semibold text-heading">
              UK hubs for PA recruitment & direct payment tools
            </div>
            <p className="mt-2 text-sm leading-6 text-text">
              Many people use{" "}
              <a
                href="https://www.independentlives.org/"
                className="font-semibold text-blue hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                independentlives.org
              </a>{" "}
              (direct payment support and recruitment information) and{" "}
              <a
                href="https://pa-pages.org/"
                className="font-semibold text-blue hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                pa-pages.org
              </a>{" "}
              (PA matching and employer tools). Access Stamp is not affiliated —
              we cite them as useful inspiration alongside our own mock
              templates in the{" "}
              <Link
                href="/advice/employing-a-personal-assistant-basics"
                className="font-semibold text-blue hover:underline"
              >
                employing a PA guide
              </Link>
              .
            </p>
          </Card>

          <Card className="border-blue-pale bg-blue-pale/35 p-6 sm:p-7">
            <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-center">
              <div>
                <div className="text-sm font-semibold uppercase tracking-wide text-muted">
                  Also useful
                </div>
                <h3 className="mt-2 font-[var(--font-heading)] text-xl text-heading">
                  Related elsewhere on Access Stamp
                </h3>
                <p className="mt-2 text-sm text-text">
                  Benefits, home adaptations, and equipment sit in other hubs —
                  they often intersect with care packages.
                </p>
                <ul className="mt-4 grid gap-2 text-sm font-semibold text-blue">
                  <li>
                    <Link
                      href="/advice/carers-allowance"
                      className="hover:underline"
                    >
                      Carer’s Allowance: eligibility and trade-offs →
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/advice/home-equipment-and-adaptations"
                      className="hover:underline"
                    >
                      Home equipment and adaptations →
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/advice/family-support-after-disability"
                      className="hover:underline"
                    >
                      Family support when needs change →
                    </Link>
                  </li>
                </ul>
              </div>
              <div className="rounded-[var(--radius-card)] border border-border bg-card p-5">
                <div className="text-sm font-semibold text-heading">
                  If care feels unsafe right now
                </div>
                <p className="mt-2 text-sm text-muted">
                  Write who is at risk, what care was promised, and what failed.
                  Safeguarding is for harm risk, not inconvenience — use it when
                  the threshold is met.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button href="/advice/when-care-plans-break-down">
                    Escalation guide
                  </Button>
                  <Button href="/advice/emergency" variant="secondary">
                    Emergency & quick help
                  </Button>
                </div>
              </div>
            </div>
          </Card>

          <section id="care-guides" className="scroll-mt-28 space-y-4">
            <h2 className="text-2xl font-semibold">
              All care and support guides
            </h2>
            <AdviceCategoryGuideList articles={articles} />
            <nav
              className="flex flex-wrap gap-x-6 underline"
              aria-label="More care help"
            >
              <a className="py-3" href="#care-start">
                Back to the top ↑
              </a>
              <Link className="py-3" href="/ask">
                Ask about care arrangements
              </Link>
            </nav>
          </section>
        </div>
      </Container>
    </div>
  );
}
