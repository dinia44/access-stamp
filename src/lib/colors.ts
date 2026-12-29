/** Access Stamp semantic colour system — see globals.css for CSS variables. */

export const ADVICE_CATEGORY_TINT: Record<string, string> = {
  "/advice/rights": "#e2f1e9",
  "/advice/care": "#e2f1e9",
  "/advice/transport": "#FFFBEB",
  "/advice/equipment": "#f1f7f3",
  "/advice/workplace": "#FFF0E4",
  "/advice/education": "#cff6e1",
  "/advice/emergency": "#FFFBEB",
  "/advice/new-to-disability": "#f1f7f3",
  "/advice/cars": "#FFFBEB",
  "/advice/sport": "#e2f1e9",
  "/advice/travel": "#e2f1e9",
};

export function adviceCategoryTint(href: string) {
  return ADVICE_CATEGORY_TINT[href] ?? "#f1f7f3";
}

import { toVerificationLabel, toVerificationType, type VerificationLabel } from "@/lib/venue-verification";

export type VerificationStatus = VerificationLabel | string;

export function verificationBadgeMeta(status: VerificationStatus) {
  const type = toVerificationType(status);
  const label = toVerificationLabel(type);

  switch (type) {
    case "onsite_audited":
      return { label, tone: "verified" as const };
    case "desk_reviewed":
      return { label, tone: "verified" as const };
    case "community_reported":
      return { label, tone: "community" as const };
    case "venue_submitted":
      return { label, tone: "blue" as const };
    case "demo":
      return { label, tone: "warning" as const };
    case "unverified":
      return { label, tone: "warning" as const };
    default:
      return { label: status, tone: "neutral" as const };
  }
}

export function confidenceBadgeMeta(level: string) {
  if (level === "High") return { label: "High confidence", tone: "verified" as const };
  if (level === "Medium") return { label: "Medium confidence", tone: "warning" as const };
  if (level === "Low") return { label: "Low confidence", tone: "error" as const };
  return { label: level, tone: "neutral" as const };
}
