import Link from "next/link";
import type { AdviceArticle } from "@/lib/content/types";
import { GuideReadAloud } from "@/components/guide/guide-read-aloud";
import { adviceTopicLabel } from "@/lib/advice-topics";

type GuideOverviewProps = {
  article: AdviceArticle;
  title: string;
  subtitle?: string;
  summary: string[];
  actions?: string[];
  readText: string;
  guideAnchor?: string;
};

const AUDIENCE_BY_CATEGORY: Record<AdviceArticle["categorySlug"], string> = {
  rights: "Disabled people, families and carers",
  workplace: "Disabled workers and jobseekers",
  care: "People arranging care and support",
  equipment: "People choosing equipment or home adaptations",
  transport: "Disabled travellers and companions",
  travel: "Disabled travellers and companions",
  cars: "Disabled drivers, passengers and families",
  education: "Disabled students, families and supporters",
  emergency: "Anyone needing urgent disability-related support",
  "new-to-disability": "People new to disability and their supporters",
  sport: "Disabled people getting active",
};

function jurisdiction(article: AdviceArticle) {
  if (Array.isArray(article.nations) && article.nations.length)
    return article.nations.join(", ");
  if (article.nations === "UK-wide") return "UK-wide";
  return "General planning only. Check the rules where you live.";
}

function readMinutes(article: AdviceArticle, readText: string) {
  return (
    article.readTimeMinutes ??
    Math.max(1, Math.ceil(readText.split(/\s+/).filter(Boolean).length / 200))
  );
}

export function GuideOverview({
  article,
  title,
  subtitle,
  summary,
  actions = [],
  readText,
  guideAnchor = "guide-content",
}: GuideOverviewProps) {
  const categoryLabel = adviceTopicLabel(article.categorySlug);
  return (
    <header id="guide-start-here" className="article-lead">
      <nav aria-label="Breadcrumb">
        <Link href="/advice">Guides</Link> <span aria-hidden="true"> / </span>
        <Link href={`/advice/${article.categorySlug}`}>{categoryLabel}</Link>
      </nav>
      <h1>{title}</h1>
      <section id="guide-quick-answer" className="scroll-mt-28">
        <h2 className="field-label">The answer in 30 seconds</h2>
        {summary.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </section>
      <div className="guide-byline">
        <span>{jurisdiction(article)}</span>
        <span>
          {article.lastReviewed
            ? "Reviewed " + article.lastReviewed
            : "Updated " + article.updated}
        </span>
        <span>{readMinutes(article, readText)} min read</span>
        <GuideReadAloud text={readText} compact />
      </div>
      <nav aria-label="Guide shortcuts">
        <a href={`#${guideAnchor}`}>Step-by-step ↓</a>
        {guideAnchor === "guide-steps" && (
          <a href="#guide-sources">Sources ↓</a>
        )}
        <Link
          href={`/ask?guide=${encodeURIComponent(article.slug)}&mode=personalise`}
        >
          Ask about this guide
        </Link>
      </nav>
      {subtitle &&
        subtitle.trim() !== title.trim() &&
        !summary.some((line) => line.trim() === subtitle.trim()) && (
          <details className="mt-2">
            <summary className="cursor-pointer py-3 font-semibold">
              What this guide covers
            </summary>
            <p>{subtitle}</p>
          </details>
        )}
      {actions.length > 0 && (
        <details className="mt-3">
          <summary className="cursor-pointer py-3 font-semibold">
            First actions for{" "}
            {AUDIENCE_BY_CATEGORY[article.categorySlug].toLowerCase()}
          </summary>
          <ol className="list-decimal space-y-2 pl-5">
            {actions.map((action, i) => (
              <li key={i}>{action}</li>
            ))}
          </ol>
        </details>
      )}
    </header>
  );
}
