"use client";

import { useMemo, useState } from "react";
import { track } from "@/lib/analytics";
import type { Venue } from "@/lib/mock-data";
import {
  assessChairAgainstVenue,
  DOOR_CLEARANCE_CM,
  parseVenueAuditMeasurements,
} from "@/lib/venue-fit";
import {
  getMeasurementLabel,
  toVerificationType,
} from "@/lib/venue-verification";

function WidthDetail({ text }: { text: string }) {
  const [finding, margin] = text.split("\n");
  return (
    <>
      <span>{finding}</span>
      {margin && <strong className="block text-heading">{margin}</strong>}
    </>
  );
}

export function WillItFitCard({ venue }: { venue: Venue }) {
  const [feedback, respond] = useState(false);
  const [widthCm, setWidthCm] = useState("");

  const widthNum = Number(widthCm.replace(",", "."));
  const assessment = useMemo(() => {
    if (!Number.isFinite(widthNum) || widthNum < 40 || widthNum > 130)
      return null;
    return assessChairAgainstVenue({ overallWidthCm: widthNum }, venue);
  }, [widthNum, venue]);

  const { openings } = parseVenueAuditMeasurements(venue);
  const obstacles = openings.filter(
    (o) => o.widthCm < Number((widthNum + DOOR_CLEARANCE_CM).toFixed(6)),
  );
  const topic = obstacles.some((o) => o.label === "Entrance")
    ? "entrance"
    : obstacles.some((o) => /toilet/i.test(o.label))
      ? "toilet"
      : obstacles.length || !openings.length
        ? "widths"
        : !venue.measurements?.entranceWidthCm
          ? "entrance"
          : !venue.measurements?.toiletDoorWidthCm
            ? "toilet"
            : "turns";

  return (
    <div className="venue-report-fit-card">
      <h3 className="text-lg font-semibold text-heading">
        Chair width and doorway clearance
      </h3>
      <p className="mt-2 text-sm text-muted">
        Your chair&apos;s{" "}
        <strong className="text-heading">widest outer width</strong> (cm),
        compared to{" "}
        <strong className="text-heading">
          {getMeasurementLabel(
            toVerificationType(venue.verificationType ?? venue.verification),
          )}
        </strong>{" "}
        on this listing where we have them — not a guarantee on the day
        (approach angle, temporary clutter, alternative entrances).
      </p>
      <p className="mt-2 text-xs text-muted">
        Built-in clearance margin:{" "}
        <strong className="text-heading">{DOOR_CLEARANCE_CM} cm</strong> as a
        planning allowance, not a guarantee of safe passage.
      </p>
      <label
        className="mt-4 block text-sm font-semibold text-heading"
        htmlFor={`chair-width-${venue.slug}`}
      >
        Overall chair width (cm)
      </label>
      <input
        id={`chair-width-${venue.slug}`}
        type="number"
        inputMode="decimal"
        min={40}
        max={130}
        step="any"
        value={widthCm}
        onChange={(e) => {
          setWidthCm(e.target.value);
          respond(false);
        }}
        className="mt-2 w-full max-w-xs rounded-[var(--radius-ui)] border border-border bg-card px-3 py-2 text-sm text-heading outline-none ring-blue focus:ring-2"
        placeholder="e.g. 68"
      />

      {assessment ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 space-y-3 text-sm leading-6 text-text"
        >
          <p>
            <WidthDetail text={assessment.summary} />
          </p>
          {assessment.detailLines.length ? (
            <ul className="list-disc space-y-1 pl-5 text-muted">
              {assessment.detailLines.map((line) => (
                <li key={line}>
                  <WidthDetail text={line} />
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : widthCm.trim() ? (
        <p className="mt-4 text-sm text-muted">
          Enter a width between 40 and 130 cm.
        </p>
      ) : null}
      {assessment && (
        <div className="mt-4 border-t border-border pt-3 text-sm">
          {feedback ? (
            <p role="status">Thank you for the feedback.</p>
          ) : (
            <>
              <p className="font-semibold">
                Could you make a decision from these widths?
              </p>
              <div className="flex flex-wrap gap-x-6">
                {["Yes", "I still need details"].map((label, i) => (
                  <button
                    key={label}
                    className="min-h-11 underline"
                    type="button"
                    onClick={() => {
                      track("venue_decision_feedback", {
                        category: i ? "needs_details" : "decision_possible",
                      });
                      respond(true);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </>
          )}
          <a
            href={`/ai-toolkit/venue-questions?topic=${topic}#questions`}
            className="inline-block py-3 underline"
          >
            Write a question for the venue
          </a>
        </div>
      )}
    </div>
  );
}
