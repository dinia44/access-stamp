import type { ToolkitOutputMap, ToolkitToolId } from "./types";

// All fields are required except those prefixed with ?. String lists use [].
// Only locally defined links are ever rendered.
const shapes: Record<ToolkitToolId, string> = {
  "access-needs-profiler":
    "situationSummary likelyRoute nextSteps[] evidenceToGather[] suggestedWording ?importantNote ?relatedGuides",
  "letter-builder":
    "subjectLine draftLetter evidenceToAttach[] followUpReminder disclaimer",
  "evidence-checklist":
    "essentialEvidence[] helpfulEvidence[] personalExamples[] questionsForProfessionals[] whatToAvoid[] nextStep",
  "article-companion":
    "checklist[] nextSteps[] draftWording relatedSections[] ?simpleEnglishSummary ?phoneScript",
  "venue-questions":
    "questionsToAsk[] shortMessage redFlags[] photosToRequest[] bookingNotes[]",
  "tribunal-bundle-helper":
    "chronology[] keyPointsForSubmission[] evidenceBundleChecklist[] likelyGaps[] hearingDayChecklist[] shortSubmissionOpening disclaimer",
  "venue-fit-planner":
    "fitSummary confidenceLevel askBeforeVisit[] redFlags[] backupPlan[] shortCallScript",
};
const risky =
  /https?:|www\.|(?:\b(?:eligible|entitled|qualify|guaranteed|must|statutory deadline|prescribe|dosage|diagnose|take medication|stop taking|mg|mcg|you can safely|will fit|legally required|by law)\b)|(?:\d+\s*(?:working\s+)?(?:hours?|days?|weeks?|months?|mg|ml)\b)|(?:£\s*\d)|(?:\b\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}\b)/i;
function text(value: unknown) {
  return (
    typeof value === "string" &&
    !!value.trim() &&
    value.length <= 6000 &&
    !risky.test(value)
  );
}
export function validOutput<T extends ToolkitToolId>(
  tool: T,
  value: unknown,
): value is ToolkitOutputMap[T] {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const result = value as Record<string, unknown>;
  const keys = new Set<string>();
  for (const token of shapes[tool].split(" ")) {
    const field = token.replace(/^\?/, "").replace(/\[\]$/, "");
    keys.add(field);
    const item = result[field];
    if (token.startsWith("?") && item === undefined) continue;
    if (field === "relatedGuides") {
      if (!Array.isArray(item)) return false;
    } else if (token.endsWith("[]")) {
      if (!Array.isArray(item) || item.length > 30 || !item.every(text))
        return false;
    } else if (!text(item)) return false;
  }
  if (tool === "venue-fit-planner" && result.confidenceLevel !== "low")
    return false;
  if (
    tool === "letter-builder" &&
    (String(result.subjectLine).length > 100 ||
      /[\r\n]/.test(String(result.subjectLine)))
  )
    return false;
  return Object.keys(result).every((k) => keys.has(k));
}
