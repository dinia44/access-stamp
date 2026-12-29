"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { AdviceArticle } from "@/lib/content/types";

const PAGE_SIZE = 9;

type Props = {
  articles: AdviceArticle[];
};

/** Paginated topic guide list — Load more instead of dumping the full index. */
export function AdviceCategoryGuideList({ articles }: Props) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const visible = useMemo(
    () => articles.slice(0, visibleCount),
    [articles, visibleCount],
  );
  const remaining = Math.max(0, articles.length - visibleCount);

  return (
    <div className="space-y-4">
      <div className="topic-index">
        {visible.map((a) => (
          <Link key={a.slug} href={"/advice/" + a.slug}>
            <span>
              {a.title}
              <small>{a.quickAnswer ?? a.excerpt}</small>
            </span>
            <span aria-hidden>→</span>
          </Link>
        ))}
      </div>
      {remaining > 0 ? (
        <button
          type="button"
          className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-card px-4 text-sm font-semibold text-heading hover:border-[var(--color-brand)]"
          onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
        >
          Load {Math.min(PAGE_SIZE, remaining)} more guides
        </button>
      ) : null}
    </div>
  );
}
