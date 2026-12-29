import type { Venue } from "@/lib/mock-data";

import { countVenueUnknowns } from "@/lib/venue-card";
import { currentEvidence, toVerificationType } from "@/lib/venue-verification";

export const QUICK_FILTERS = [
  "Step-free entrance",
  "Accessible toilet",
  "Blue Badge parking",
  "Powerchair suitable",
  "Changing Places",
  "Reviewed remotely",
] as const;

export type FilterGroup = {
  title: string;
  filters: { label: string; key: string }[];
};

export const FILTER_GROUPS: FilterGroup[] = [
  {
    title: "Getting in",
    filters: [
      { label: "Step-free entrance", key: "Step-free entrance" },
      { label: "Doorways 80 cm or wider", key: "Wide doorways (80cm+)" },
      { label: "Ramp access", key: "Ramp access" },
      { label: "Automatic doors", key: "Automatic doors" },
    ],
  },
  {
    title: "Moving around",
    filters: [
      { label: "Lift access", key: "Lift access" },
      { label: "Turning space 150 cm or more", key: "Turning space (150cm+)" },
    ],
  },
  {
    title: "Toilets",
    filters: [
      { label: "Accessible toilet", key: "Accessible toilet" },
      { label: "Changing Places", key: "Changing Places toilet" },
      { label: "Left-side transfer", key: "Left-side transfer" },
      { label: "Right-side transfer", key: "Right-side transfer" },
    ],
  },
  {
    title: "Arrival",
    filters: [
      { label: "Blue Badge parking", key: "Nearby Blue Badge parking" },
      { label: "Drop-off nearby", key: "Drop-off nearby" },
      { label: "Parking within 50 m", key: "Parking within 50m" },
    ],
  },
  {
    title: "Sensory",
    filters: [{ label: "Quiet environment", key: "Quiet environment" }],
  },
  {
    title: "Communication",
    filters: [
      { label: "Hearing loop", key: "Hearing loop" },
      { label: "Clear signage", key: "Clear signage" },
    ],
  },
  {
    title: "Assistance",
    filters: [
      {
        label: "Staff disability awareness",
        key: "Staff disability awareness",
      },
      { label: "Assistance dog information", key: "Assistance dogs welcome" },
    ],
  },
  {
    title: "Evidence",
    filters: [
      { label: "On-site verified", key: "__verified_onsite" },
      { label: "Reviewed remotely", key: "__verified_desk" },
      { label: "Demo", key: "__demo_listing" },
    ],
  },
];

/** Maps quick-filter labels to internal filter keys */
export const QUICK_FILTER_KEYS: Record<string, string> = {
  "Step-free entrance": "Step-free entrance",
  "Accessible toilet": "Accessible toilet",
  "Blue Badge parking": "Nearby Blue Badge parking",
  "Wheelchair seating": "__seating_available",
  "Step-free route": "__wheelchair_access",
  "Staff assistance": "Staff assistance",
  "Powerchair suitable": "Powered wheelchair suitable",
  "Changing Places": "Changing Places toilet",
  "Quiet / sensory-friendly": "Quiet environment",
  "Verified by Access Stamp": "__verified_onsite",
  "Reviewed remotely": "__verified_desk",
  "Desk reviewed or audited": "__verified_desk",
};

const SUMMARY_FEATURES = [
  "Step-free entrance",
  "Accessible toilet",
  "Nearby Blue Badge parking",
  "Lift access",
  "Changing Places toilet",
  "Powered wheelchair suitable",
  "Quiet environment",
] as const;

const FEATURE_DISPLAY: Record<string, string> = {
  "Step-free entrance": "Step-free entrance",
  "Accessible toilet": "Accessible toilet",
  "Nearby Blue Badge parking": "Nearby Blue Badge parking",
  "Lift access": "Lift access",
  "Changing Places toilet": "Changing Places toilet",
  "Powered wheelchair suitable": "Powerchair suitable",
  "Quiet environment": "Quiet / sensory-friendly area",
  "Wide doorways (80cm+)": "Doorways 80 cm or wider",
};

export function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function tokenize(input: string) {
  return normalize(input).split(" ").filter(Boolean);
}

const QUERY_SYNONYMS: Record<string, string[]> = {
  toilet: ["accessible toilet", "toilets", "bathroom", "wc"],
  parking: ["blue badge parking", "nearby blue badge parking", "car park"],
  quiet: ["quiet environment", "calm", "sensory"],
  stepfree: ["step free", "step-free entrance", "wheelchair access"],
};

export function credibilityScore(verification: string, confidence: string) {
  const type = toVerificationType(verification);
  const verificationScore =
    type === "onsite_audited"
      ? 5
      : type === "desk_reviewed"
        ? 4
        : type === "venue_submitted"
          ? 3
          : type === "community_reported"
            ? 2
            : type === "demo"
              ? 0
              : 1;
  const confidenceScore =
    confidence === "High" ? 3 : confidence === "Medium" ? 2 : 1;
  return verificationScore + confidenceScore;
}

function matchesFeatureFilter(venue: Venue, key: string): boolean {
  const type = toVerificationType(venue.verificationType ?? venue.verification);
  if (key === "__verified_onsite") return type === "onsite_audited";
  if (key === "__verified_desk") return type === "desk_reviewed";
  if (key === "__demo_listing") return type === "demo";
  if (key === "__verified_community") return type === "community_reported";
  if (key === "__high_confidence") return venue.confidence === "High";
  if (key === "__has_unknowns") return countVenueUnknowns(venue) > 0;
  if (key === "__recently_updated") {
    const age = Date.now() - Date.parse(venue.lastUpdated);
    return age >= 0 && age < 90 * 86400000;
  }
  if (key === "__verified_checked") return type === "onsite_audited" || type === "desk_reviewed";
  const aliases: Record<string,string> = {
    __wheelchair_access: "Step-free route",
    __seating_available: "Wheelchair seating",
    __hearing_loop: "Hearing loop",
  };
  const feature = aliases[key] ?? key;
  return venue.features[feature] === "yes" && (type === "demo" || currentEvidence(venue.evidence?.[feature]));
}



const QUERY_STOPWORDS = new Set([
  "a",
  "an",
  "and",
  "at",
  "for",
  "in",
  "of",
  "on",
  "or",
  "the",
  "to",
  "no",
]);

export function significantQueryTokens(input: string): string[] {
  return tokenize(input).filter(
    (term) => term.length >= 3 && !QUERY_STOPWORDS.has(term),
  );
}

export function scoreVenueQueryMatch(venue: Venue, query: string): number {
  const q = query.trim();
  if (!q) return 0;

  const normalizedQuery = normalize(q);
  const normalizedName = normalize(venue.name);
  if (!normalizedQuery) return 0;

  // Exact and near-exact venue names always win ranking.
  if (normalizedName === normalizedQuery) return 10_000;
  if (
    normalizedName.startsWith(normalizedQuery) ||
    normalizedQuery.startsWith(normalizedName)
  ) {
    return 5_000;
  }
  if (normalizedName.includes(normalizedQuery)) return 2_500;

  const terms = significantQueryTokens(q);
  if (!terms.length) return 0;

  const expandedTerms = terms.flatMap((term) => [
    term,
    ...(QUERY_SYNONYMS[term] ?? []).flatMap((s) => tokenize(s)),
  ]);
  const featureKeys = Object.entries(venue.features)
    .filter(([, value]) => value === "yes")
    .map(([key]) => key.toLowerCase());
  const haystack = [
    venue.name.toLowerCase(),
    venue.location.toLowerCase(),
    venue.type.toLowerCase(),
    venue.summary.toLowerCase(),
    ...venue.tags.map((t) => t.toLowerCase()),
    ...featureKeys,
  ].map(normalize);

  // Every significant token must match somewhere — prevents silent unrelated hits.
  const allTermsMatch = terms.every((term) =>
    haystack.some((field) => field.includes(term)),
  );
  if (!allTermsMatch) return 0;

  return expandedTerms.reduce((acc, term) => {
    if (!term || term.length < 3) return acc;
    if (normalize(venue.name).includes(term)) return acc + 12;
    if (haystack.some((field) => field.includes(term))) return acc + 3;
    return acc;
  }, 0);
}

export function filterVenues(
  venues: Venue[],
  {
    query,
    selectedFilters,
    verifiedOnly,
    sortBy,
  }: {
    query: string;
    selectedFilters: string[];
    verifiedOnly: boolean;
    sortBy: string;
  },
): Venue[] {
  let items = [...venues];

  const q = query.trim();
  if (q) {
    items = items
      .map((v) => ({ venue: v, score: scoreVenueQueryMatch(v, q) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.venue);
  }

  if (selectedFilters.length) {
    items = items.filter((v) =>
      selectedFilters.every((f) => matchesFeatureFilter(v, f)),
    );
  }

  if (verifiedOnly) {
    items = items.filter((v) => {
      const type = toVerificationType(v.verificationType ?? v.verification);
      return type === "onsite_audited" || type === "desk_reviewed";
    });
  }

  if (sortBy === "Evidence confidence") {
    items.sort(
      (a, b) =>
        credibilityScore(b.verificationType ?? b.verification, b.confidence) -
        credibilityScore(a.verificationType ?? a.verification, a.confidence),
    );
  } else if (sortBy === "Distance") {
    items.sort((a, b) => a.location.localeCompare(b.location));
  } else if (sortBy === "Credibility") {
    items.sort(
      (a, b) =>
        credibilityScore(b.verificationType ?? b.verification, b.confidence) -
        credibilityScore(a.verificationType ?? a.verification, a.confidence),
    );
  } else {
    items.sort((a, b) => b.confidence.localeCompare(a.confidence));
  }

  return items;
}

export function buildAccessSummary(venue: Venue): string {
  const parts = SUMMARY_FEATURES.filter((f) => venue.features[f] === "yes").map(
    (f) => FEATURE_DISPLAY[f] ?? f,
  );
  if (parts.length) return parts.join(" · ");
  return venue.summary;
}

export function buildBestFor(venue: Venue): string {
  const audiences: string[] = [];
  if (venue.features["Step-free entrance"] === "yes")
    audiences.push("people who need step-free access");
  if (venue.features["Turning space (150cm+)"] === "yes")
    audiences.push("manual wheelchair users");
  if (venue.features["Powered wheelchair suitable"] === "yes")
    audiences.push("powerchair users");
  if (venue.features["Quiet environment"] === "yes")
    audiences.push("people who need quieter spaces");
  if (venue.features["Changing Places toilet"] === "yes")
    audiences.push("people who need Changing Places");
  if (!audiences.length)
    return "Check the full access report for who this venue suits best.";
  const unique = [...new Set(audiences)];
  return unique.map((a) => a.charAt(0).toUpperCase() + a.slice(1)).join(", ");
}

export function buildWarning(venue: Venue): string | null {
  const type = toVerificationType(venue.verificationType ?? venue.verification);
  if (type === "demo") {
    return "Demo listing — for illustration only. Confirm all details with the venue before travelling.";
  }
  if (type === "unverified") {
    return "Check before visiting: access details are not yet verified.";
  }
  if (venue.confidence === "Low") {
    return "Check before visiting: confidence rating is low — confirm details before travel.";
  }
  const unknownToilet = venue.features["Accessible toilet"] === "unknown";
  const noTransfer =
    venue.features["Left-side transfer"] !== "yes" &&
    venue.features["Right-side transfer"] !== "yes";
  if (unknownToilet) {
    return "Check before visiting: accessible toilet not confirmed.";
  }
  if (venue.features["Accessible toilet"] === "yes" && noTransfer) {
    return "Check before visiting: toilet transfer side not confirmed.";
  }
  if (venue.features["Turning space (150cm+)"] === "no") {
    return "Check before visiting: tight turning space reported near seating or counters.";
  }
  return null;
}

export function directionsUrl(venue: Venue): string {
  const q = encodeURIComponent(`${venue.name}, ${venue.location}, UK`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

export function mapIncomingFilters(input: string): string[] {
  if (!input.trim()) return [];
  const requested = input
    .split(",")
    .map((x) => normalize(x))
    .filter(Boolean);

  const allKeys = [
    ...FILTER_GROUPS.flatMap((g) => g.filters.map((f) => f.key)),
    ...Object.values(QUICK_FILTER_KEYS),
  ];

  return [...new Set(allKeys)].filter((key) => {
    const label =
      FILTER_GROUPS.flatMap((g) => g.filters).find((f) => f.key === key)
        ?.label ??
      Object.entries(QUICK_FILTER_KEYS).find(([, v]) => v === key)?.[0] ??
      key;
    const n = normalize(label);
    return requested.some((r) => n === r || normalize(key) === r);
  });
}

export function mapQueryToFilters(query: string): string[] {
  const q = normalize(query);
  if (!q) return [];
  const keys: string[] = [];
  for (const group of FILTER_GROUPS) {
    for (const f of group.filters) {
      if (q.includes(normalize(f.label))) keys.push(f.key);
    }
  }
  for (const [label, key] of Object.entries(QUICK_FILTER_KEYS)) {
    if (q.includes(normalize(label))) keys.push(key);
  }
  return [...new Set(keys)];
}
