import { expect, test } from "@playwright/test";

test("Open Door home links load at phone and desktop widths", async ({ page }) => {
  await page.goto("/venue-finder");
  await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute("href", "/icon.svg");
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute("href", "/access-stamp-logo-2026.png");
  const home = (region: "banner" | "contentinfo") =>
    page.getByRole(region).getByRole("link", { name: "Access Stamp — home", exact: true });
  for (const region of ["banner", "contentinfo"] as const) {
    const link = home(region);
    await expect(link).toHaveAttribute("href", "/");
    const logo = link.getByRole("img", { name: "Access Stamp" });
    await logo.scrollIntoViewIfNeeded();
    await logo.evaluate((image: HTMLImageElement) => image.decode());
    await expect(logo).toBeVisible();
  }
  await expect(home("contentinfo").locator("img")).toHaveAttribute("src", "/logo-reverse.svg");

  for (const width of [320, 390, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.evaluate(() => document.fonts.ready);
    const box = await home("banner").boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    const nextControl = width < 1024
      ? page.getByTestId("site-utility-dock")
      : page.getByRole("navigation", { name: "Primary navigation" });
    expect(box!.x + box!.width).toBeLessThanOrEqual((await nextControl.boundingBox())!.x);
  }
  await home("banner").focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/");
});
