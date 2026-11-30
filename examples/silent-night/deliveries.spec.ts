import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import type { NightScene } from "./night/scene";

/** The lit chimney's offset from the Wichtel. */
const gap = (page: Page) =>
  page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    return { dx: night.chimney.x - night.wichtel.x, dy: night.chimney.y - night.wichtel.y };
  });

/** Holds one arrow key until the Wichtel is within 3 px of the chimney on that axis. */
async function walk(page: Page, axis: "dx" | "dy") {
  const d = (await gap(page))[axis];
  const key = axis === "dx" ? (d > 0 ? "ArrowRight" : "ArrowLeft") : d > 0 ? "ArrowDown" : "ArrowUp";
  await page.keyboard.down(key);
  await page.waitForFunction((axis) => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    const d = axis === "dx" ? night.chimney.x - night.wichtel.x : night.chimney.y - night.wichtel.y;
    return Math.abs(d) < 3;
  }, axis);
  await page.keyboard.up(key);
}

test("at 0:15 a chimney lights; walking to it and standing there delivers", async ({ page }) => {
  await page.goto("/examples/silent-night/");
  await page.waitForFunction(() => window.game?.scene.isActive("night"));
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.safe = 1e9; // bumps stay out of this rule
    night.joy = -Infinity; // so do level-ups
    night.clock = 14.5; // fast-forward to just before the first chimney
  });
  await page.waitForFunction(() => (window.game.scene.getScene("night") as NightScene).night.chimney.lit);
  // A slow frame can carry him past the stop; walk again until he stands well inside the ring.
  for (let tries = 0; tries < 4; tries++) {
    const { dx, dy } = await gap(page);
    if (Math.hypot(dx, 2 * dy) < 5) break;
    await walk(page, "dx");
    await walk(page, "dy");
  }
  await page.waitForFunction(
    () => (window.game.scene.getScene("night") as NightScene).night.chimney.delivered === 1,
  );
  expect(
    await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.chimney.lit),
  ).toBe(false);
});
