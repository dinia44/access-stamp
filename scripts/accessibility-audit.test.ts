import assert from "node:assert/strict";
import { test } from "node:test";
import { SAMPLE_VENUES } from "../src/lib/mock-data";
import { VENUES } from "../src/data/venues";
import {
  assessChairAgainstVenue,
  parseVenueAuditMeasurements,
} from "../src/lib/venue-fit";
import { ACCESS_AREAS } from "../src/lib/venue-access-features";
import { countVenueUnknowns } from "../src/lib/venue-card";
import {
  buildVenueFinderQueryString,
  getFilteredVenues,
  parseVenueFinderSearchParams,
} from "../src/lib/venue-finder-params";
import { safeVenueReturnUrl } from "../src/lib/venue-return-url";

const harbour = SAMPLE_VENUES.find(
  (v) => v.slug === "harbour-kitchen-liverpool",
)!;

test("78cm chair must flag the 80cm toilet door even when the entrance fits", () => {
  const result = assessChairAgainstVenue({ overallWidthCm: 78 }, harbour);
  assert.match(result.summary, /Insufficient clearance at toilet door/);
  assert.ok(
    result.detailLines.some((line) => /Entrance: 92 cm — within/.test(line)),
  );
  assert.ok(
    result.detailLines.some((line) =>
      /Toilet door: 80 cm — insufficient/.test(line),
    ),
  );
  assert.ok(
    result.detailLines.some((line) =>
      /Demonstration measurements only/.test(line),
    ),
  );
  assert.ok(!JSON.stringify(result).includes("**"));
});

test("clearance boundary and unknown widths cannot overclaim fit", () => {
  assert.match(
    assessChairAgainstVenue({ overallWidthCm: 75 }, harbour).summary,
    /Within the listed/,
  );
  assert.match(
    assessChairAgainstVenue({ overallWidthCm: 75.1 }, harbour).summary,
    /Insufficient clearance/,
  );
  const missing = { ...harbour, measurements: undefined, photos: [] };
  assert.match(
    assessChairAgainstVenue({ overallWidthCm: 60 }, missing).summary,
    /No measured doorway/,
  );
  for (const width of [NaN, Infinity, 39, 131])
    assert.match(
      assessChairAgainstVenue({ overallWidthCm: width }, harbour).summary,
      /between 40 and 130/,
    );
});

test("legacy and canonical consumers share the same measurement values", () => {
  const canonical = VENUES.find((v) => v.slug === harbour.slug)!;
  assert.deepEqual(harbour.measurements, canonical.measurements);
  assert.equal(parseVenueAuditMeasurements(harbour).doorClearCm, 80);
  const conflictingCaption = {
    ...harbour,
    photos: [
      {
        src: "example",
        alt: "",
        label: "Door",
        measurement: "Door width measured: 99cm",
      },
    ],
  };
  assert.equal(
    parseVenueAuditMeasurements(conflictingCaption).openings[0].widthCm,
    canonical.measurements!.entranceWidthCm,
  );
});

test("every displayed feature is counted, including missing seed fields", () => {
  for (const venue of SAMPLE_VENUES) {
    for (const area of ACCESS_AREAS)
      for (const key of area.points)
        assert.ok(venue.features[key], `${venue.slug}: ${key}`);
    assert.equal(
      countVenueUnknowns(venue),
      Object.values(venue.features).filter((v) => v === "unknown").length,
    );
  }
  assert.equal(harbour.features["Powered wheelchair suitable"], "unknown");
  assert.equal(countVenueUnknowns(harbour), 10);
});

test("cafe and café return the same local Manchester venue", () => {
  const search = (query: string) =>
    getFilteredVenues(SAMPLE_VENUES, {
      query,
      location: "Manchester",
      filters: [],
    });
  assert.deepEqual(search("cafe"), search("café"));
  assert.ok(search("cafe").some((v) => v.slug === "gallery-cafe-manchester"));
  assert.ok(search("cafe").every((v) => v.location.startsWith("Manchester,")));
});

test("an unmatched town or conflicting venue query does not broaden geographically", () => {
  assert.equal(
    getFilteredVenues(SAMPLE_VENUES, {
      query: "Harbour Kitchen",
      location: "Manchester",
      filters: [],
      center: { lat: 53.48, lng: -2.24 },
    }).length,
    0,
  );
  assert.equal(
    getFilteredVenues(SAMPLE_VENUES, {
      query: "cafe",
      location: "Uckfield",
      filters: [],
    }).length,
    0,
  );
});

test("search state round-trips through the venue return URL", () => {
  const state = {
    query: "café",
    location: "Manchester",
    filters: ["Accessible toilet"],
    sortBy: "Evidence confidence" as const,
    page: 2,
    viewMode: "list" as const,
  };
  const query = buildVenueFinderQueryString(state);
  assert.deepEqual(parseVenueFinderSearchParams(new URLSearchParams(query)), {
    ...state,
    center: undefined,
  });
  const url = `/venue-finder?${query}#venue-gallery-cafe-manchester`;
  assert.equal(safeVenueReturnUrl(url), url);
  for (const bad of [
    "https://evil.example",
    "//evil.example",
    "/venue-finder-evil",
    "/venue-finder/../admin",
    "/venue-finder?x=\\evil",
  ])
    assert.equal(safeVenueReturnUrl(bad), "/venue-finder");
});

import { parseUserChairDimensions } from "../src/lib/venue-fit";
import { currentEvidence, inDate } from "../src/lib/venue-verification";
import { getAdviceArticles } from "../src/lib/content/advice";
import { searchAdviceGuides } from "../src/lib/advice-guide-meta";
import { validOutput } from "../src/lib/ai-toolkit/output-policy";
import { mockLetterBuilder } from "../src/lib/ai-toolkit/mock";
import { pageQuery, PAGE_SIZE } from "../src/lib/venue-page";
import { queryVenuePage } from "../src/lib/venue-query.server";

test("width comparison excludes captions, conflicting measurements and unlabeled objects", () => {
  for (const prompt of [
    "The door is 75 cm wide",
    "my chair is 75 cm wide",
    "chair outer width is 72 cm and doorway 80 cm",
    "my chair outer width is 73 inches",
  ]) {
    assert.deepEqual(parseUserChairDimensions(prompt), {});
  }
  assert.equal(
    parseUserChairDimensions("My chair overall width is 74.5 cm")
      .overallWidthCm,
    74.5,
  );
  const venue = {
    ...harbour,
    photos: [
      {
        label: "Bay",
        src: "/bay",
        alt: "",
        measurement: "95 cm bay, 170 cm circle",
      },
    ],
    measurements: {
      entranceWidthCm: 92,
      clearanceCm: 5,
      openings: [
        { id: "stage", route: "Auditorium", label: "Side aisle", widthCm: 72 },
      ],
    },
  };
  const numbers = parseVenueAuditMeasurements(venue);
  assert.equal(numbers.turningSpaceCm, null);
  assert.equal(numbers.openings.length, 2);
  assert.equal(numbers.doorClearCm, 72);
  assert.match(
    assessChairAgainstVenue({ overallWidthCm: 73 }, venue).summary,
    /side aisle/,
  );
});
test("an expired or disputed feature cannot match", () => {
  const now = new Date("2026-12-29T12:00:00Z");
  assert.ok(!inDate("2026-02-30", "2027-01-01", now));
  assert.ok(!inDate("2026-01-01", "2026-12-29", now));
  assert.ok(!inDate("2027-01-01", "2028-01-01", now));
  assert.ok(
    !currentEvidence({
      checked: "2024-01-01",
      recheck: "2099-01-01",
      owner: "Access",
      source: "Site check",
      disputed: true,
    }),
  );
  const venues = getFilteredVenues(
    [
      {
        ...harbour,
        features: {
          "Turning space (150cm+)": "yes",
          "Wheelchair seating": "unknown",
        },
      },
    ],
    { query: "", location: "", filters: ["__seating_available"] },
  );
  assert.equal(venues.length, 0);
});
test("page payloads are bounded and GPS stays in the browser", () => {
  const query = pageQuery({
    query: "",
    location: "Near me",
    center: { lat: 53.40123, lng: -2.97234 },
    filters: [],
  });
  assert.ok(query.nearby);
  assert.doesNotMatch(JSON.stringify(query), /53\.40123|-2\.97234/);
  const page = queryVenuePage({
    query: "",
    location: "",
    filters: [],
    page: 1,
  });
  assert.ok(page.venues.length <= PAGE_SIZE);
  assert.ok(
    page.venues.every((v) => !v.contact && (v.photos?.length ?? 0) <= 1),
  );
});
test("every seed guide has complete short wording and a reference, with EHC coverage scoped", async () => {
  const guides = await getAdviceArticles();
  for (const guide of guides) {
    assert.ok(
      guide.quickAnswer && !guide.quickAnswer.endsWith("…"),
      guide.slug,
    );
    assert.ok(
      guide.sections.some(
        (s) =>
          s.type === "links" &&
          s.items.some((l) => l.href.startsWith("https://")),
      ),
      guide.slug,
    );
  }
  const matches = searchAdviceGuides(guides, {
    query: "EHCP",
    nation: "England",
  });
  assert.ok(matches.length >= 2);
  assert.deepEqual(
    matches,
    searchAdviceGuides(guides, { query: "EHC", nation: "England" }),
  );
  assert.deepEqual(
    searchAdviceGuides(guides, { query: "EHCP", nation: "Scotland" }),
    [],
  );
});
test("the letter fallback respects the recipient and does not invent evidence", () => {
  const letter = mockLetterBuilder({
    recipient: "Venue team",
    letterType: "Other",
    tone: "formal",
    askingFor: "Confirm the entrance width",
    whatHappened: "I am visiting",
    evidenceExamples: "",
  });
  assert.equal(letter.subjectLine, "Confirm the entrance width");
  assert.match(letter.draftLetter, /^Dear Venue team,/);
  assert.deepEqual(letter.evidenceToAttach, []);
  assert.ok(validOutput("letter-builder", letter));
  assert.ok(
    !validOutput("letter-builder", {
      ...letter,
      draftLetter: "You are entitled to £500.",
    }),
  );
  assert.ok(
    !validOutput("letter-builder", { ...letter, evidenceToAttach: {} }),
  );
});
