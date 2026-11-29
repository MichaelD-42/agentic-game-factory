import { expect, test } from "@playwright/test";

declare global {
  interface Window {
    wichtel: { x: number; y: number };
  }
}

const x = (page: import("@playwright/test").Page) => page.evaluate(() => window.wichtel.x);

test.beforeEach(async ({ page }) => {
  await page.goto("/examples/silent-night/");
  await page.waitForFunction(() => window.wichtel !== undefined);
});

test("the right arrow walks the Wichtel right", async ({ page }) => {
  const start = await x(page);
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(300);
  await page.keyboard.up("ArrowRight");
  expect(await x(page)).toBeGreaterThan(start + 10);
});

// The mouse drives the same Phaser pointer as a thumb, so a drag stands in for one.
test("a drag on the left half steers the Wichtel, and lifting stops it", async ({ page }) => {
  const canvas = (await page.locator("canvas").boundingBox())!;
  const start = await x(page);
  await page.mouse.move(canvas.x + canvas.width * 0.2, canvas.y + canvas.height * 0.6);
  await page.mouse.down();
  await page.mouse.move(canvas.x + canvas.width * 0.3, canvas.y + canvas.height * 0.6, { steps: 4 });
  await page.waitForTimeout(300);
  await page.mouse.up();
  await page.waitForTimeout(100); // the release lands on the next frame
  const moved = await x(page);
  expect(moved).toBeGreaterThan(start + 10);
  await page.waitForTimeout(200);
  expect(await x(page)).toBe(moved);
});
