"use client";

import { GuideReadAloud } from "@/components/guide/guide-read-aloud";

export function GuideFullGuideToolbar() {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#627d71] bg-white px-4 text-sm font-semibold text-heading transition-colors hover:bg-[#e2f1e9] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#07483c] focus-visible:outline-offset-2 print:hidden"
      >
        Print guide
      </button>
    </div>
  );
}

export function GuideFullGuideReadAloud({ text }: { text: string }) {
  return <GuideReadAloud text={text} />;
}
