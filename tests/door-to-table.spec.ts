import { test, expect } from "@playwright/test";

for (const width of [320, 390, 768, 1440]) {
  test("pilot journeys reflow at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 });
    for (const path of [
      "/",
      "/for-venues",
      "/submit-venue",
      "/venue/harbour-kitchen-liverpool",
      "/advice/ehc-plan-basics",
      "/help-cards/wheelchair-access-venue",
      "/ai-toolkit/venue-questions",
    ]) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
        path,
      ).toBe(true);
    }
  });
}
test("restaurant questions bypass retrieval and do not fabricate venues", async ({
  request,
}) => {
  const r = await request.post("/api/ask", {
    data: {
      situation: "Can I check this restaurant for access?",
      nation: "England",
    },
  });
  expect(r.ok()).toBe(true);
  const data = await r.json();
  expect(data.mode).toBe("venue-message");
  expect(data.sources).toEqual([]);
  expect(data.tools[0].href).toBe("/ai-toolkit/venue-questions");
});
test("help card edits do not enter the address or persist on reload", async ({
  page,
}) => {
  await page.goto("/help-cards/wheelchair-access-venue");
  await page.getByRole("button", { name: "Edit wording", exact: true }).click();
  await page
    .getByLabel("Your wording", { exact: true })
    .fill("Check side door before lunch");
  await page.getByRole("button", { name: "Show message", exact: true }).click();
  await expect(page.getByText("Check side door before lunch")).toBeVisible();
  expect(page.url()).not.toContain("lunch");
  await page.reload();
  await expect(page.getByText("Check side door before lunch")).toHaveCount(0);
});
test("the public sitemap excludes demonstration venues and redirects", async ({
  request,
}) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  expect(xml).toContain("https://accessstamp.co.uk/corrections");
  expect(xml).not.toMatch(
    /\.vercel\.app|venue-fit-planner|\/venue\/harbour-kitchen-liverpool|\/ai<\/loc>/,
  );
});

test("a correction keeps its draft on failure and only shows the issued receipt", async ({
  page,
}) => {
  let sent: Record<string, string> = {};
  let attempts = 0;
  await page.route("**/api/venue-corrections", (route) => {
    sent = route.request().postDataJSON();
    attempts++;
    return route.fulfill(
      attempts === 1
        ? { status: 503, json: { error: "Delivery unavailable" } }
        : { status: 200, json: { reference: "AS-TEST123" } },
    );
  });
  await page.goto("/corrections?venue=harbour-kitchen-liverpool");
  await page.getByLabel("Feature or measurement").fill("Entrance");
  await page.getByLabel("Date checked", { exact: true }).fill("2026-01-14");
  await page.getByLabel("What needs correcting?").fill("Door has been changed");
  await page.getByRole("button", { name: "Send for review" }).click();
  await expect(
    page.getByText("Delivery unavailable", { exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("What needs correcting?")).toHaveValue(
    "Door has been changed",
  );
  await page.getByRole("button", { name: "Send for review" }).click();
  await expect(page.getByText("AS-TEST123")).toBeVisible();
  expect(sent).toEqual({
    slug: "harbour-kitchen-liverpool",
    feature: "Entrance",
    checked: "2026-01-14",
    change: "Door has been changed",
  });
});

test("the review enquiry submits the selected venue and all contact details", async ({
  page,
}) => {
  let sent: Record<string, string> = {};
  await page.route("**/api/for-venues-lead", (route) => {
    sent = route.request().postDataJSON();
    return route.fulfill({ status: 200, json: { ok: true, delivered: true } });
  });
  await page.goto("/for-venues");
  const form = page.locator("#book-audit");
  await form.getByLabel("Venue name").fill("Test Cafe");
  await form.getByLabel("Your name").fill("Sample");
  await form.getByLabel("Email").fill("review@example.com");
  await form.locator('input[type="tel"]').fill("01234567890");
  const type = await form.getByLabel("Venue type").selectOption({ index: 1 });
  await form.getByLabel("Town").fill("Uckfield");
  await form.locator("textarea").fill("Please quote for a review.");
  await form.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByText(/Your enquiry has been sent/)).toBeVisible();
  expect(sent).toEqual({
    venueName: "Test Cafe",
    contactName: "Sample",
    email: "review@example.com",
    phone: "01234567890",
    venueType: type[0],
    town: "Uckfield",
    notes: "Please quote for a review.",
  });
});
