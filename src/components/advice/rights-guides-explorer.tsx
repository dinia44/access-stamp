"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { normalizeGuideQuery } from "@/lib/advice-guide-meta";
import type { AdviceArticle } from "@/lib/mock-data";

function articleSearchText(a: AdviceArticle): string {
  const chunks = [a.title, ...a.tags];
  for (const s of a.sections) {
    if (s.type === "p") chunks.push(s.text);
    if (s.type === "h2") chunks.push(s.text);
    if (s.type === "callout") chunks.push(s.title, s.body);
  }
  return chunks.join(" ").toLowerCase();
}

export function RightsGuidesExplorer({
  articles,
}: {
  articles: AdviceArticle[];
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = normalizeGuideQuery(query).replace(/^pip review$/, "pip renewal");
    if (!q) return articles;
    return articles.filter((a) =>
      normalizeGuideQuery(articleSearchText(a)).includes(q),
    );
  }, [articles, query]);

  return (
    <div className="space-y-4">
      <label className="block text-sm font-semibold text-muted">
        Search all rights guides
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mt-1 h-11 w-full max-w-xl rounded-[var(--radius-ui)] border border-border bg-white px-3 text-heading"
          placeholder="Try NHS, housing, UC, complaint, advocacy…"
          autoComplete="off"
        />
      </label>
      <p className="text-sm text-muted">
        Showing {filtered.length} of {articles.length} guides
        {query.trim() ? ` for “${query.trim()}”` : ""}.
      </p>
      <ul className="rights-list">
        {filtered.map((a) => (
          <li key={a.slug}>
            <Link href={"/advice/" + a.slug}>
              {a.title}
              <span aria-hidden="true">↗</span>
            </Link>
          </li>
        ))}
      </ul>
      {filtered.length === 0 && (
        <p role="status">
          Try a shorter phrase or{" "}
          <Link className="underline" href="/advice">
            search all guides
          </Link>
          .
        </p>
      )}
    </div>
  );
}
