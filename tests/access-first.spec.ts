import { expect, test } from "@playwright/test";

for (const width of [390, 1440]) {
  test.describe(`Access Stamp at ${width}px`, () => {
    test.use({ viewport: { width, height: width === 390 ? 844 : 900 } });

    test("saved reading settings work before reopening the panel", async ({
      page,
    }) => {
      await page.goto("/");
      const panel = page.getByTestId("accessibility-options-panel");
      await page
        .getByRole("button", {
          name: /open accessibility options|accessibility/i,
        })
        .first()
        .click();
      await panel.getByLabel("Text size").selectOption("large");
      await panel.getByLabel("Line spacing").selectOption("wide");
      const boxes = panel.getByRole("checkbox");
      await expect(boxes).toHaveCount(3);
      for (const box of await boxes.all()) await box.check();
      await page.keyboard.press("Escape");
      await expect(panel).toHaveCount(0);
      await page.reload();
      for (const path of ["", "/about"]) {
        if (path) await page.goto(path);
        await expect(panel).toHaveCount(0);
        const body = page.locator("body");
        await expect(body).toHaveAttribute("data-text-scale", "large");
        await expect(body).toHaveAttribute("data-line-spacing", "wide");
        for (const flag of ["high-contrast", "reduce-motion", "dyslexia-font"])
          await expect(body).toHaveAttribute("data-" + flag, "on");
        await expect(page.locator("html")).toHaveCSS("font-size", "18px");
      }
    });

    test("the comparison sends only the relevant question topic", async ({
      page,
    }) => {
      for (const [venue, cm, key, topic] of [
        ["harbour-kitchen-liverpool", "78", "toilet", "Space in the toilet"],
        ["harbour-kitchen-liverpool", "94", "entrance", "Entrance width"],
        ["gallery-cafe-manchester", "78", "widths", "Door widths"],
      ]) {
        await page.goto("/venue/" + venue);
        if (key === "toilet")
          await expect(
            page.locator("main").getByText("92 cm", { exact: true }).first(),
          ).toBeInViewport();
        await page
          .getByRole("spinbutton", { name: /overall chair width/i })
          .fill(cm);
        if (key === "toilet") {
          await expect(
            page.getByText("3 cm short of the allowance.", { exact: true }),
          ).toBeVisible();
          await expect(
            page.getByText("9 cm to spare after the allowance.", {
              exact: true,
            }),
          ).toBeVisible();
        }
        const link = page.getByRole("link", {
          name: "Write a question for the venue",
        });
        const href = "/ai-toolkit/venue-questions?topic=" + key + "#questions";
        await expect(link).toHaveAttribute("href", href);
        await link.click();
        await expect(page).toHaveURL(href);
        await expect(page.locator("main h1")).toHaveCount(1);
        await expect(
          page.getByRole("button", { name: topic, pressed: true }),
        ).toBeVisible();
        await expect(page.locator(".question-draft")).not.toContainText(cm);
        await expect(
          page
            .locator("details")
            .filter({ hasText: "Generate a tailored list online" }),
        ).not.toHaveAttribute("open", "");
      }
    });

    test("guide search finds everyday wording and surfaces an urgent answer", async ({
      page,
    }) => {
      await page.goto("/advice");
      for (const [query, slug] of [
        ["PIP review", "pip-renewal-form-what-to-write"],
        ["My wheelchair has broken down", "wheelchair-breakdown-what-to-do"],
      ]) {
        await page
          .getByRole("searchbox", { name: "Search guides" })
          .fill(query);
        await page.getByRole("button", { name: "Search", exact: true }).click();
        await expect(
          page.locator('main a[href="/advice/' + slug + '"]').first(),
        ).toBeInViewport();
      }
      await page.goto("/advice/wheelchair-breakdown-what-to-do");
      await expect(
        page.locator("#guide-quick-answer p").first(),
      ).toBeInViewport();
      await page.goto("/advice/ehc-plan-basics");
      const steps = page.locator("#guide-steps");
      await expect(steps).not.toContainText(
        "Take this step carefully before moving on",
      );
      await expect(steps).not.toContainText("?.");
      await expect(
        steps.getByText(/Does each need have a clearly matched provision/),
      ).toHaveCount(1);
    });
  });
}

test("the pilot offers a visitor suggestion instead of distance ranking", async ({
  page,
}) => {
  await page.goto("/venue-finder");
  await expect(
    page.getByRole("button", { name: /use my location/i }),
  ).toHaveCount(0);
  await expect(
    page.getByLabel("Sort venues").locator("option"),
  ).not.toContainText(["Distance"]);
  await page.getByRole("button", { name: /More filters/ }).click();
  await expect(
    page.getByRole("button", { name: /Doorways 80 cm or wider/ }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByLabel("Town or postcode").fill("Uckfield");
  await page.getByRole("button", { name: /Search examples/ }).click();
  const empty = page.locator('section[aria-labelledby="empty-state-heading"]');
  await expect(empty).toContainText(
    "We haven’t checked a venue in Uckfield yet",
  );
  await expect(
    empty.getByRole("link", { name: "Suggest a place to check" }),
  ).toHaveAttribute("href", "/submit-venue");
});
