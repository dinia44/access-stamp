import Link from "next/link";
import { AdviceCategoryGuideList } from "@/components/advice/advice-category-guide-list";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PageLayout } from "@/components/page-layout";
import { SetChatContext } from "@/components/chat/set-context";
import { getAdviceArticles } from "@/lib/content/advice";
import type { AdviceArticle } from "@/lib/content/types";

export type AdviceCategoryLandingProps = {
  categorySlug: AdviceArticle["categorySlug"];
  breadcrumbLabel: string;
  badge: string;
  title: string;
  subtitle: string;
  quickActions: { label: string; href: string }[];
  featuredSlugs: string[];
  topicAreas: { title: string; desc: string; href: string }[];
  checklistTitle?: string;
  checklistItems?: string[];
};

export async function AdviceCategoryLanding({
  categorySlug,
  breadcrumbLabel,
  badge,
  title,
  subtitle,
  quickActions,
  featuredSlugs,
  topicAreas,
  checklistTitle,
  checklistItems,
}: AdviceCategoryLandingProps) {
  const all = await getAdviceArticles();
  const articles = all.filter((a) => a.categorySlug === categorySlug);
  const featured = featuredSlugs
    .map((slug) => articles.find((a) => a.slug === slug))
    .filter((a): a is AdviceArticle => Boolean(a));

  const shortcuts = new Map(
    quickActions.map((item) => [item.href, item.label]),
  );
  for (const article of featured) {
    const href = "/advice/" + article.slug;
    if (!shortcuts.has(href)) shortcuts.set(href, article.title);
  }
  const otherTopics = topicAreas.filter((t) => !shortcuts.has(t.href));
  return (
    <PageLayout>
      <SetChatContext page={{ kind: "advice" }} />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Guides", href: "/advice" },
          { label: breadcrumbLabel },
        ]}
      />
      <header className="index-head" id="topic-start">
        <p className="field-label">{badge}</p>
        <h1>{title}</h1>
        <p>{subtitle}</p>
        <nav aria-label="Guide shortcuts">
          <a href="#topic-guides">All {articles.length} guides ↓</a>
          <Link href="/advice">Search guides</Link>
        </nav>
      </header>
      <section className="topic-index">
        <h2>
          {categorySlug === "emergency"
            ? "What’s happening?"
            : "Common questions"}
        </h2>
        {Array.from(shortcuts).map(([href, label]) => (
          <Link key={href} href={href}>
            {label}
            <span aria-hidden>→</span>
          </Link>
        ))}
        {otherTopics.map((t) => (
          <Link key={t.href} href={t.href}>
            <span>
              {t.title}
              <small>{t.desc}</small>
            </span>
            <span aria-hidden>→</span>
          </Link>
        ))}
      </section>
      {checklistItems?.length ? (
        <details
          open={categorySlug === "emergency"}
          className="border-y border-current"
        >
          <summary className="cursor-pointer py-4 text-xl font-semibold">
            {checklistTitle ?? "Before you start"}
          </summary>
          <ul className="list-disc space-y-2 pb-5 pl-5">
            {checklistItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </details>
      ) : null}
      <section id="topic-guides" className="scroll-mt-28 space-y-4">
        <h2 className="text-2xl font-semibold">All guides in this section</h2>
        <AdviceCategoryGuideList articles={articles} />
        <div className="flex flex-wrap gap-x-6 underline">
          <a className="py-3" href="#topic-start">
            Back to the top ↑
          </a>
          <Link className="py-3" href="/ask">
            Ask about a situation
          </Link>
        </div>
      </section>
    </PageLayout>
  );
}
