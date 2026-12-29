import Link from "next/link";
import type { HelpCard } from "@/data/help-cards/types";

import { helpCardTaskCategoryLabel } from "@/lib/help-cards/categories";
import { formatReviewDate, isValidIsoDate } from "@/lib/help-cards/format";
import { isAuthoritativeSource } from "@/lib/help-cards/authority";

export function HelpCardHubPreview({ card }: { card: HelpCard }) {
  const words = card.variants[0]?.rules[0]?.suggestedWording;
  const reviewedAt = card.variants[0]?.reviewedAt;
  const hasReviewDate = isValidIsoDate(reviewedAt);
  const hasAuthoritative = card.sources.some((source) =>
    isAuthoritativeSource(source.authorityType),
  );

  return (
    <article className="carry-card">
      <p className="field-label">
        {helpCardTaskCategoryLabel(card.categoryKey)}
      </p>
      <h3>
        <Link href={`/help-cards/${card.slug}`}>{card.title}</Link>
      </h3>
      {words ? <blockquote>“{words}”</blockquote> : <p>{card.summary}</p>}
      <p className="text-sm">
        {card.region} ·{" "}
        {hasAuthoritative ? "Source-backed" : "Practical prompt"}
        {hasReviewDate && reviewedAt && (
          <>
            {" "}
            · Reviewed{" "}
            <time dateTime={reviewedAt}>{formatReviewDate(reviewedAt)}</time>
          </>
        )}
      </p>
    </article>
  );
}
