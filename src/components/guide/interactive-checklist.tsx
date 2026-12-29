"use client";

import { useEffect, useId, useState } from "react";

type InteractiveChecklistProps = {
  items: string[];
  labelledBy: string;
  className?: string;
};

/** Real labelled checkboxes for actionable guide checklists. */
export function InteractiveChecklist({
  items,
  labelledBy,
  className,
}: InteractiveChecklistProps) {
  const baseId = useId();
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const [remember, save] = useState(false);
  const [problem, setProblem] = useState("");
  const revision = items
    .join("|")
    .split("")
    .reduce((n, c) => (31 * n + c.charCodeAt(0)) | 0, 0);
  const suffix = ":" + labelledBy + ":" + revision;
  const key = (suffix: string) =>
    "as:guide:" + window.location.pathname + suffix;
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(key(suffix));
        if (raw) {
          const flags = JSON.parse(raw);
          if (Array.isArray(flags)) {
            setChecked(
              Object.fromEntries(flags.map((flag, i) => [i, flag === true])),
            );
            save(true);
          }
        }
      } catch {
        setProblem("Saving is unavailable on this device.");
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [suffix]);
  function persist(values: Record<number, boolean>, enabled: boolean) {
    try {
      if (enabled)
        localStorage.setItem(
          key(suffix),
          JSON.stringify(items.map((_, i) => !!values[i])),
        );
      else localStorage.removeItem(key(suffix));
      save(enabled);
      setProblem("");
    } catch {
      setProblem(
        "Could not update saved progress. Check browser storage settings.",
      );
    }
  }
  return (
    <>
      <ul
        className={
          className ??
          "mt-3 space-y-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4"
        }
        aria-labelledby={labelledBy}
      >
        {items.map((item, index) => {
          const id = `${baseId}-${index}`;
          return (
            <li key={item}>
              <label
                htmlFor={id}
                className="flex min-h-[44px] cursor-pointer items-start gap-3 text-sm leading-6 text-text"
              >
                <input
                  id={id}
                  type="checkbox"
                  checked={Boolean(checked[index])}
                  onChange={(event) => {
                    const next = { ...checked, [index]: event.target.checked };
                    setChecked(next);
                    if (remember) persist(next, true);
                  }}
                  className="mt-1 h-5 w-5 shrink-0 rounded border-[var(--color-border-mid)] text-[var(--color-trust)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] focus-visible:outline-offset-2"
                />
                <span
                  className={
                    checked[index]
                      ? "text-[var(--color-text-muted)] line-through"
                      : undefined
                  }
                >
                  {item}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer py-3">
          Save or clear progress
        </summary>
        <p>
          Anyone using this browser could see which guide you used. Only save on
          a private device.
        </p>
        <label className="flex gap-3 items-center py-3">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => persist(checked, e.target.checked)}
          />
          Remember this list on this device
        </label>
        <button
          type="button"
          className="min-h-11 underline"
          onClick={() => {
            setChecked({});
            persist({}, false);
          }}
        >
          Clear progress
        </button>
        {problem && <p role="alert">{problem}</p>}
      </details>
    </>
  );
}
