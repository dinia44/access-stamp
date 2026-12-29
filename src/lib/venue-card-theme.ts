import type { Venue } from "@/lib/mock-data";
import { toVerificationLabel, toVerificationType } from "@/lib/venue-verification";

export type VenueCardTheme = {
  id: "primary" | "green" | "purple" | "orange";
  accent: string;
  accentSoft: string;
  accentRing: string;
  buttonSolid: string;
  buttonSolidHover: string;
};

export const VENUE_CARD_THEMES: VenueCardTheme[] = [
  {
    id: "primary",
    accent: "#07483c",
    accentSoft: "#e2f1e9",
    accentRing: "#9abab0",
    buttonSolid: "bg-[#07483c] hover:bg-[#07483c]",
    buttonSolidHover: "#07483c",
  },
  {
    id: "green",
    accent: "#07483c",
    accentSoft: "#e2f1e9",
    accentRing: "#C8E6C9",
    buttonSolid: "bg-[#07483c] hover:bg-[#07483c]",
    buttonSolidHover: "#07483c",
  },
  {
    id: "purple",
    accent: "#7C3AED",
    accentSoft: "#F5F3FF",
    accentRing: "#DDD6FE",
    buttonSolid: "bg-[#7C3AED] hover:bg-[#6D28D9]",
    buttonSolidHover: "#6D28D9",
  },
  {
    id: "orange",
    accent: "#EA8A1A",
    accentSoft: "#FFF7ED",
    accentRing: "#FED7AA",
    buttonSolid: "bg-[#EA8A1A] hover:bg-[#C2410C]",
    buttonSolidHover: "#C2410C",
  },
];

export function themeForVenueIndex(index: number): VenueCardTheme {
  return VENUE_CARD_THEMES[index % VENUE_CARD_THEMES.length];
}

export type VenueFeatureChip = {
  label: string;
  icon: "step-free" | "toilet" | "parking" | "lift" | "hearing" | "quiet";
};

export function getVenueBadge(venue: Venue, index: number): { label: string; emoji: string } {
  void index;
  const type = toVerificationType(venue.verificationType ?? venue.verification);
  return { label: toVerificationLabel(type), emoji: type === "onsite_audited" ? "✓" : "📋" };
}

export function getVenueFeatureChips(venue: Venue): VenueFeatureChip[] {
  const chips: VenueFeatureChip[] = [];
  if (venue.features["Step-free entrance"] === "yes") {
    chips.push({ label: "Step-free", icon: "step-free" });
  }
  if (venue.features["Accessible toilet"] === "yes") {
    chips.push({ label: "Accessible toilet", icon: "toilet" });
  }
  if (venue.features["Nearby Blue Badge parking"] === "yes") {
    chips.push({ label: "Parking", icon: "parking" });
  }
  if (venue.features["Lift access"] === "yes") {
    chips.push({ label: "Lift", icon: "lift" });
  }
  if (venue.tags.some((tag) => /hearing\s*loop/i.test(tag))) {
    chips.push({ label: "Hearing loop", icon: "hearing" });
  }
  if (venue.features["Quiet environment"] === "yes") {
    chips.push({ label: "Quiet space", icon: "quiet" });
  }
  return chips.slice(0, 4);
}

export function formatVenueLocation(location: string): string {
  const parts = location.split(",").map((part) => part.trim());
  if (parts.length >= 2) {
    return `${parts[0]}, ${parts.slice(1).join(", ")}`;
  }
  return location;
}
