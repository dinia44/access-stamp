import { ADVICE_ARTICLES as seeds } from "@/lib/mock-data";
import type { AdviceArticle } from "@/lib/content/types";
import { getSanityClient } from "@/lib/sanity/client";
import { isSanityConfigured } from "@/lib/sanity/env";
import { mapSanityAdviceDoc } from "@/lib/sanity/map-advice";
import { ADVICE_ARTICLES_QUERY } from "@/lib/sanity/queries";

import { prepareGuides } from "./guide-policy";

const FALLBACK_ARTICLES = prepareGuides(seeds);
let cached: { articles: AdviceArticle[]; until: number } | undefined;
let pending: Promise<AdviceArticle[]> | undefined;

async function fetchAdviceFromSanity(): Promise<AdviceArticle[]> {
  const client = getSanityClient();
  if (!client) return [];

  try {
    const docs = await client.fetch<unknown[]>(ADVICE_ARTICLES_QUERY);
    return docs
      .map((doc) =>
        mapSanityAdviceDoc(doc as Parameters<typeof mapSanityAdviceDoc>[0]),
      )
      .filter((a): a is AdviceArticle => Boolean(a));
  } catch (err) {
    console.error("[content] Sanity advice fetch failed", err);
    return [];
  }
}

/** All advice articles — Sanity when configured, otherwise in-repo mock data. */
export async function getAdviceArticles(): Promise<AdviceArticle[]> {
  if (!isSanityConfigured()) return FALLBACK_ARTICLES;

  if (cached && Date.now() < cached.until) return cached.articles;
  if (!pending)
    pending = fetchAdviceFromSanity()
      .then((docs) => {
        const next = prepareGuides(docs);
        if (!next.length)
          console.error(
            "[content] No published CMS guides. Serving last known collection. Retrying in 60 seconds.",
          );
        const articles = next.length
          ? next
          : (cached?.articles ?? FALLBACK_ARTICLES);
        cached = {
          articles,
          until: Date.now() + (next.length ? 300_000 : 60_000),
        };
        return articles;
      })
      .finally(() => {
        pending = undefined;
      });
  return pending;
}

export async function getAdviceArticleBySlug(slug: string) {
  return (await getAdviceArticles()).find((a) => a.slug === slug);
}

export { FALLBACK_ARTICLES as ADVICE_ARTICLES_STATIC };
