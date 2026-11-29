import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import type { NightScene } from "./night/scene";

const x = (page: Page) => page.evaluate(() => (window.game.scene.getScene("night") as NightScene).wichtel.x);

test.beforeEach(async ({ page }) => {
  await page.goto("/examples/silent-night/");
  await page.waitForFunction(() => window.game?.scene.isActive("night"));
});

test("the right arrow walks the Wichtel right, and the camera keeps him near the centre", async ({
  page,
}) => {
  const start = await x(page);
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(2000);
  await page.keyboard.up("ArrowRight");
  expect(await x(page)).toBeGreaterThan(start + 100);
  const offCentre = await page.evaluate(() => {
    const night = window.game.scene.getScene("night") as NightScene;
    return night.wichtel.x - night.cameras.main.scrollX - night.cameras.main.width / 2;
  });
  expect(Math.abs(offCentre)).toBeLessThan(40);
});

test("D walks right like the arrow", async ({ page }) => {
  const start = await x(page);
  await page.keyboard.down("d");
  await page.waitForTimeout(300);
  await page.keyboard.up("d");
  expect(await x(page)).toBeGreaterThan(start + 10);
});

// The mouse drives the same Phaser pointer as a thumb, so a drag stands in for one.
test("a drag on the left half steers the Wichtel, and lifting stops him", async ({ page }) => {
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

test.describe("on a phone held sideways", () => {
  test.use({ viewport: { width: 844, height: 390 } });

  test("the snow fills the screen and a thumb near the left edge steers", async ({ page }) => {
    const canvas = (await page.locator("canvas").boundingBox())!;
    expect(canvas.width).toBeGreaterThanOrEqual(843);
    const start = await x(page);
    await page.mouse.move(844 * 0.15, 390 * 0.6);
    await page.mouse.down();
    await page.mouse.move(844 * 0.15 + 30, 390 * 0.6, { steps: 4 });
    await page.waitForTimeout(300);
    await page.mouse.up();
    expect(await x(page)).toBeGreaterThan(start + 10);
  });
});
