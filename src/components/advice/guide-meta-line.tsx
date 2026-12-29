import type { AdviceArticle } from "@/lib/content/types";
import {
  formatGuideMetaLine,
  getGuidePrimaryTag,
  getGuideLastReviewed,
  getNationSuffix,
} from "@/lib/advice-guide-meta";
import { adviceTopicLabel } from "@/lib/advice-topics";

export function GuideMetaLine({
  article,
  categoryLabel,
  className = "text-sm text-[#435e54]",
}: {
  article: AdviceArticle;
  categoryLabel?: string;
  className?: string;
}) {
  const nationSuffix = getNationSuffix(article);
  return (
    <p className={className}>
      {formatGuideMetaLine(article, categoryLabel)}
      {nationSuffix ? (
        <span className="font-semibold text-[#07483c]"> {nationSuffix}</span>
      ) : null}
    </p>
  );
}

export function GuideReviewedPill({ article }: { article: AdviceArticle }) {
  return (
    <span className="inline-flex items-center rounded-full bg-[#e2f1e9] px-2.5 py-1 text-xs font-semibold text-[#07483c]">
      Reviewed {getGuideLastReviewed(article)}
    </span>
  );
}

export function GuideTagEyebrow({ article }: { article: AdviceArticle }) {
  return (
    <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#07483c]">
      {getGuidePrimaryTag(article)}
    </span>
  );
}

export function GuideCategoryEyebrow({
  article,
  className = "text-xs font-semibold uppercase tracking-[0.08em] text-[#07483c]",
}: {
  article: AdviceArticle;
  className?: string;
}) {
  return <span className={className}>{adviceTopicLabel(article.categorySlug)}</span>;
}
