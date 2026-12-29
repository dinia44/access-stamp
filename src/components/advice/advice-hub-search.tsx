"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { AdviceArticle, AdviceCategorySlug } from "@/lib/content/types";
import { ADVICE_TOPICS, adviceTopicLabel } from "@/lib/advice-topics";
import {
  formatGuideMetaLine,
  getNationSuffix,
  NATION_FILTER_OPTIONS,
  searchAdviceGuides,
  type NationFilter,
} from "@/lib/advice-guide-meta";

const VISIBLE_RESULTS = 5;

type AdviceHubSearchProps = {
  articles: AdviceArticle[];
};

function isTopicSlug(value: string | null): value is AdviceCategorySlug {
  return Boolean(value && ADVICE_TOPICS.some((topic) => topic.slug === value));
}

function isNationFilter(value: string | null): value is NationFilter {
  return Boolean(
    value && NATION_FILTER_OPTIONS.some((option) => option.id === value),
  );
}

export function AdviceHubSearch({ articles }: AdviceHubSearchProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [topicSlug, setTopicSlug] = useState<AdviceCategorySlug | null>(() => {
    const value = searchParams.get("topic");
    return isTopicSlug(value) ? value : null;
  });
  const [nation, setNation] = useState<NationFilter | null>(() => {
    const value = searchParams.get("nation");
    return isNationFilter(value) ? value : null;
  });
  const countRef = useRef<HTMLParagraphElement>(null);
  const [limit, setLimit] = useState(VISIBLE_RESULTS);

  const syncUrl = useCallback(
    (next: {
      q?: string;
      topic?: AdviceCategorySlug | null;
      nation?: NationFilter | null;
    }) => {
      const params = new URLSearchParams(searchParams.toString());
      const q = next.q ?? query;
      const topic = next.topic === undefined ? topicSlug : next.topic;
      const nationValue = next.nation === undefined ? nation : next.nation;

      if (q.trim()) params.set("q", q.trim());
      else params.delete("q");
      if (topic) params.set("topic", topic);
      else params.delete("topic");
      if (nationValue) params.set("nation", nationValue);
      else params.delete("nation");

      const qs = params.toString();
      window.history.replaceState(
        null,
        "",
        qs ? `${pathname}?${qs}` : pathname,
      );
    },
    [nation, pathname, query, searchParams, topicSlug],
  );

  // A delayed URL update must never replace newer text the visitor has typed.
  useEffect(() => {
    function restoreFilters() {
      const params = new URLSearchParams(window.location.search);
      const topic = params.get("topic");
      const region = params.get("nation");
      setQuery(params.get("q") ?? "");
      setTopicSlug(isTopicSlug(topic) ? topic : null);
      setNation(isNationFilter(region) ? region : null);
      setLimit(VISIBLE_RESULTS);
    }
    window.addEventListener("popstate", restoreFilters);
    return () => window.removeEventListener("popstate", restoreFilters);
  }, []);

  const results = useMemo(
    () => searchAdviceGuides(articles, { query, topicSlug, nation }),
    [articles, query, topicSlug, nation],
  );

  const isActive = Boolean(query.trim() || topicSlug || nation);
  const visible = results.slice(0, limit);
  const hiddenCount = Math.max(0, results.length - visible.length);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    syncUrl({ q: query });
    requestAnimationFrame(() => {
      const count = countRef.current;
      count?.focus({ preventScroll: true });
      count?.scrollIntoView({ block: "center" });
    });
  }

  function clearFilters() {
    setQuery("");
    setTopicSlug(null);
    setNation(null);
    window.history.replaceState(null, "", pathname);
  }

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-soft)] sm:p-5">
      <form
        onSubmit={onSubmit}
        className="flex flex-col gap-3 sm:flex-row sm:items-end"
      >
        <div className="min-w-0 flex-1">
          <label
            htmlFor="advice-hub-search"
            className="mb-1.5 block text-sm font-semibold text-[var(--color-ink)]"
          >
            Search guides
          </label>
          <input
            id="advice-hub-search"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setLimit(VISIBLE_RESULTS);
            }}
            placeholder={`Try "PIP renewal" or "Blue Badge"`}
            className="min-h-[44px] w-full rounded-none border border-[var(--color-border)] bg-[var(--color-canvas)] px-4 text-base text-[var(--color-ink)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-brand)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]"
          />
        </div>
        <button
          type="submit"
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-none bg-[var(--color-brand)] px-6 text-sm font-semibold text-white transition hover:bg-[var(--color-brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] focus-visible:ring-offset-2"
        >
          Search
        </button>
      </form>

      <div className="mt-3 grid grid-cols-2 gap-3 text-sm font-semibold">
        <label>
          Topic
          <select
            value={topicSlug ?? ""}
            onChange={(e) => {
              const topic = isTopicSlug(e.target.value) ? e.target.value : null;
              setTopicSlug(topic);
              syncUrl({ topic });
            }}
            className="mt-1 block min-h-11 w-full border border-current bg-white px-1"
          >
            <option value="">All topics</option>
            {ADVICE_TOPICS.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Nation
          <select
            value={nation ?? ""}
            onChange={(e) => {
              const next = isNationFilter(e.target.value)
                ? e.target.value
                : null;
              setNation(next);
              syncUrl({ nation: next });
            }}
            className="mt-1 block min-h-11 w-full border border-current bg-white px-1"
          >
            <option value="">All nations</option>
            {NATION_FILTER_OPTIONS.map((n) => (
              <option key={n.id} value={n.id}>
                {n.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {isActive ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-4">
          <p
            ref={countRef}
            tabIndex={-1}
            aria-live="polite"
            className="text-sm font-semibold text-[var(--color-ink)]"
          >
            {results.length}{" "}
            {results.length === 1 ? "guide matches" : "guides match"}
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[var(--color-brand)] hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : null}

      {isActive ? (
        <div aria-live="polite" className="mt-3">
          {visible.length ? (
            <ul className="space-y-2">
              {visible.map((article) => {
                const nationSuffix = getNationSuffix(article);
                return (
                  <li key={article.slug}>
                    <Link
                      href={`/advice/${article.slug}`}
                      className="block rounded-[var(--radius-md)] px-2 py-2 transition hover:bg-[var(--color-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
                    >
                      <div className="font-[family-name:var(--font-heading)] text-base font-medium text-[var(--color-ink)]">
                        {article.title}
                      </div>
                      <div className="mt-1 text-sm text-[var(--color-text-muted)]">
                        {formatGuideMetaLine(
                          article,
                          adviceTopicLabel(article.categorySlug),
                        )}
                        {nationSuffix ? (
                          <span className="font-semibold text-[var(--color-brand)]">
                            {" "}
                            {nationSuffix}
                          </span>
                        ) : null}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm leading-6 text-[var(--color-text-muted)]">
              Try fewer words or clear a filter.{" "}
              {nation &&
                "Only guides with confirmed coverage appear for your nation."}{" "}
              <Link href="/ask" className="underline">
                Ask about your situation
              </Link>
              {nation === "Scotland" &&
                /ehc|education|school|send/i.test(query) && (
                  <a
                    className="block py-3 underline"
                    href="https://www.mygov.scot/school-dispute-additional-needs"
                  >
                    Scotland • Additional support for learning
                  </a>
                )}
              {nation === "Wales" &&
                /ehc|education|school|send/i.test(query) && (
                  <a
                    className="block py-3 underline"
                    href="https://www.gov.wales/additional-learning-needs-aln-decision-making-and-communication-html"
                  >
                    Wales • Additional learning needs
                  </a>
                )}
              {nation === "Northern Ireland" &&
                /ehc|education|school|send/i.test(query) && (
                  <a
                    className="block py-3 underline"
                    href="https://send.eani.org.uk/sites/default/files/2024-09/What%20Questions%20can%20a%20parent%20ask%20when%20their%20child%20or%20young%20person%20has%20SEN.PDF"
                  >
                    Northern Ireland • Questions for parents about SEN (PDF)
                  </a>
                )}
              {nation === "Scotland" &&
                /pip|personal independence/i.test(query) && (
                  <a
                    className="block py-3 underline"
                    href="https://www.mygov.scot/adult-disability-payment/how-to-apply"
                  >
                    Scotland • Adult Disability Payment
                  </a>
                )}
            </p>
          )}

          {hiddenCount > 0 && (
            <button
              type="button"
              onClick={() => setLimit(limit + 10)}
              className="py-3 font-semibold underline"
            >
              Show more guides ({hiddenCount} remaining)
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}
