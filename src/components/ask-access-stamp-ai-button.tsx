"use client";

import { useChat } from "@/components/chat/provider";

type Props = {
  prefill?: string;
  variant?: "hero" | "compact";
  className?: string;
};

export function AskAccessStampAiButton({ prefill, variant = "compact", className = "" }: Props) {
  const { openChat } = useChat();

  const defaultPrefill = "Help me find an accessible venue and understand what access features I should look for.";

  if (variant === "hero") {
    return (
      <button
        type="button"
        onClick={() => openChat({ prefill: prefill || defaultPrefill })}
        className={`mt-3 grid min-h-11 w-full cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-3 rounded-lg border border-[#627d71] bg-[#e2f1e9] px-3 py-2 text-left transition-colors hover:border-[#07483c]/40 hover:bg-[#cff6e1] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#07483c] focus-visible:outline-offset-4 ${className}`}
        aria-label="Ask the AI Access Assistant"
      >
        <span
          className="grid h-8 w-8 place-items-center rounded-full bg-[#cff6e1] text-sm text-[#07483c]"
          aria-hidden="true"
        >
          ✦
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-[#092e28]">Ask the AI Access Assistant</span>
            <span className="rounded-full border border-[#9abab0] bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#07483c]">
              Beta
            </span>
          </div>
          <p className="truncate text-xs text-[#435e54]">
            Get help finding venues, understanding access features, and planning your visit.
          </p>
        </div>
        <span className="text-[#07483c]" aria-hidden="true">
          ›
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => openChat({ prefill: prefill || defaultPrefill })}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#627d71] bg-white px-4 text-sm font-semibold text-[#092e28] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#07483c]/40 hover:bg-[#e2f1e9] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#cff6e1] focus-visible:ring-offset-2 ${className}`}
      aria-label="Ask Access Stamp AI"
    >
      <span className="text-[#07483c]" aria-hidden="true">
        ✦
      </span>
      Ask Access Stamp AI
    </button>
  );
}
