"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { HelpCard } from "@/data/help-cards/types";
import type { HelpCardDownloadResolveResult } from "@/data/help-cards/download-types";
import { HelpCardContextSelector } from "@/components/help-cards/help-card-context-selector";
import { HelpCardReviewMetadata } from "@/components/help-cards/help-card-review-metadata";
import { HelpCardAtAGlance } from "@/components/help-cards/help-card-at-a-glance";
import { HelpCardRuleSections } from "@/components/help-cards/help-card-rule-section";
import { IfChallenged } from "@/components/help-cards/if-challenged";
import { HelpCardDetailActions } from "@/components/help-cards/help-card-detail-actions";

function HelpCardDetailBodyInner({
  card,
  download,
}: {
  card: HelpCard;
  download: HelpCardDownloadResolveResult;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [activeId, setActiveId] = useState(() => {
    const value = searchParams.get("context");
    return card.variants.some((variant) => variant.id === value) ? value! : card.variants[0]?.id;
  });

  useEffect(() => {
    const value = searchParams.get("context");
    if (value && card.variants.some((variant) => variant.id === value)) {
      setActiveId(value);
    }
  }, [card.variants, searchParams]);

  const variant = useMemo(
    () => card.variants.find((item) => item.id === activeId) ?? card.variants[0],
    [activeId, card.variants],
  );

  function onChange(id: string) {
    setActiveId(id);
    const params = new URLSearchParams(searchParams.toString());
    if (card.variants[0]?.id === id) params.delete("context");
    else params.set("context", id);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  if (!variant) return null;
  const rule = variant.rules.find(r=>r.suggestedWording) ?? variant.rules[0];
  const source = card.sources.find(item=>rule?.sourceIds.includes(item.id));

  return (
    <div className="space-y-8">
      <HelpCardContextSelector variants={card.variants} activeId={variant.id} onChange={onChange} />

      {rule && <ShowRequest key={variant.id} wording={rule.suggestedWording || "Could you help me check this? " + rule.headline}
        scope={source?.jurisdiction || variant.contextLabel} reviewed={variant.reviewedAt} source={source?.title} />}
      <details>
        <summary className="min-h-11 cursor-pointer font-semibold">Review details and authority</summary>
        <HelpCardReviewMetadata card={card} variant={variant} />
      </details>

      <HelpCardAtAGlance rules={variant.rules} />

      <section aria-labelledby="rules-heading">
        <h2 id="rules-heading" className="text-2xl font-semibold text-[var(--color-ink)]">
          What the rules say
        </h2>
        <div className="mt-4">
          <HelpCardRuleSections rules={variant.rules} sources={card.sources} />
        </div>
      </section>

      <IfChallenged rules={variant.rules} sources={card.sources} cardTitle={card.title} />

      {variant.confirm?.length ? (
        <section aria-labelledby="confirm-heading">
          <h2 id="confirm-heading" className="text-2xl font-semibold text-[var(--color-ink)]">
            What to confirm
          </h2>
          <ul className="mt-4 list-disc space-y-2 pl-5" role="list">
            {variant.confirm.map((item) => (
              <li key={item} className="text-sm leading-6 text-[var(--color-ink)]">
                {item}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="download-print-heading">
        <h2 id="download-print-heading" className="sr-only">
          Download or print this card
        </h2>
        <HelpCardDetailActions card={card} download={download} />
      </section>
    </div>
  );
}

export function HelpCardDetailBody({
  card,
  download,
}: {
  card: HelpCard;
  download: HelpCardDownloadResolveResult;
}) {
  return (
    <Suspense fallback={<div className="text-sm text-[var(--color-text-muted)]">Loading card…</div>}>
      <HelpCardDetailBodyInner card={card} download={download} />
    </Suspense>
  );
}

function ShowRequest({wording,scope,reviewed,source}:{wording:string,scope:string,reviewed?:string,source?:string}) {
  const [draft,setDraft] = useState(wording);
  const [editing,toggle] = useState(false);
  const [status,setStatus] = useState("");
  return <section className="space-y-4 border-l-4 border-[var(--color-brand)] bg-white p-5">
    <h2 className="text-lg font-bold">Show this message</h2>
    {editing ? <textarea aria-label="Your wording" rows={5} maxLength={900} className="w-full border p-3 text-lg" value={draft} onChange={e=>{setDraft(e.target.value);setStatus("")}}/> : <p className="whitespace-pre-wrap break-words text-2xl leading-snug">{draft}</p>}
    <div className="flex flex-wrap gap-4 font-semibold underline">
      <button className="min-h-11" disabled={!draft.trim()} onClick={async()=>{try{await navigator.clipboard.writeText(draft);setStatus("Message copied.")}catch{toggle(true);setStatus("Select and copy the wording manually.")}}}>Copy message</button>
      <button className="min-h-11" onClick={()=>toggle(!editing)}>{editing?"Show message":"Edit wording"}</button>
      <button className="min-h-11" onClick={()=>{setDraft(wording);toggle(false);setStatus("Original wording restored.")}}>Reset</button>
    </div>
    <p role="status" className="text-sm">{status || "Edits stay on this page. Downloads contain the original wording."}</p>
    <p className="text-sm">{scope} · {reviewed ? "Reviewed " + reviewed : "Review pending"} · <a className="underline" href="#official-sources">{source || "Check sources"}</a></p>
    <p className="text-sm">A conversation prompt. Check the conditions below before relying on it.</p>
  </section>;
}
