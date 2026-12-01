import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import type { NightScene } from "./night/scene";
import { HOLD } from "./night/chimneys";
import { SCATTER, SHOWER } from "./night/night";

/** The offset from the Wichtel to the lit chimney's sleigh until he carries its gift, then to the chimney. */
const gap = (page: Page) =>
  page.evaluate(() => {
    const { chimney: c, wichtel: w } = (window.game.scene.getScene("night") as NightScene).night;
    return { dx: c.goalX - w.x, dy: c.goalY - w.y, carrying: c.carrying };
  });

/** Holds one arrow key until the Wichtel is within 3 px of the target on that axis, or picks up the gift on the way. */
async function walk(page: Page, axis: "dx" | "dy") {
  const { [axis]: d, carrying } = await gap(page);
  const key = axis === "dx" ? (d > 0 ? "ArrowRight" : "ArrowLeft") : d > 0 ? "ArrowDown" : "ArrowUp";
  await page.keyboard.down(key);
  await page.waitForFunction(
    ([axis, carrying]) => {
      const { chimney: c, wichtel: w } = (window.game.scene.getScene("night") as NightScene).night;
      return c.carrying !== carrying || Math.abs(axis === "dx" ? c.goalX - w.x : c.goalY - w.y) < 3;
    },
    [axis, carrying] as const,
  );
  await page.keyboard.up(key);
}

/** Walks until the Wichtel stands well inside the target: a slow frame can carry him past a stop. */
async function reach(page: Page) {
  for (let tries = 0; tries < 4; tries++) {
    const { dx, dy } = await gap(page);
    if (Math.hypot(dx, 2 * dy) < 5) return;
    await walk(page, "dx");
    await walk(page, "dy");
  }
}

/** Puts the Wichtel 30 px left of where he walks next, so the test walks the last stretch, not two rings. */
const near = (page: Page) =>
  page.evaluate(() => {
    const { chimney: c, wichtel: w } = (window.game.scene.getScene("night") as NightScene).night;
    w.x = w.prevX = c.goalX - 30;
    w.y = w.prevY = c.goalY;
  });

/** Crumbs he has, plus those lying within the shower's reach of the hut. */
const loot = (page: Page) =>
  page.evaluate((scatter) => {
    const {
      crumbs,
      dropped: d,
      chimney: c,
      pull,
    } = (window.game.scene.getScene("night") as NightScene).night;
    let lying = 0;
    for (let i = 0; i < d.alive.length; i++)
      if (d.alive[i] && Math.hypot(d.x[i] - c.x, d.y[i] - c.y) <= scatter * pull) lying++;
    return crumbs + lying;
  }, SCATTER);

test("at 0:15 a chimney and its sleigh light; fetching the gift and standing in the chimney delivers and showers crumbs", async ({
  page,
}) => {
  await page.goto("/examples/silent-night/");
  await page.waitForFunction(() => window.game?.scene.isActive("night"));
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.safe = 1e9; // bumps stay out of this rule
    night.joy = -Infinity; // so do level-ups
    night.clock = 14.5; // fast-forward to just before the first chimney
  });
  await page.waitForFunction(() => (window.game.scene.getScene("night") as NightScene).night.chimney.lit);
  await near(page);
  await reach(page);
  await page.waitForFunction(
    () => (window.game.scene.getScene("night") as NightScene).night.chimney.carrying,
  );
  await near(page);
  await reach(page);
  // Count just before the delivery lands, so crumbs from calmed Humbugs on the walk don't count.
  await page.waitForFunction(
    (hold) => (window.game.scene.getScene("night") as NightScene).night.chimney.held > hold,
    HOLD - 0.3,
  );
  const before = await loot(page);
  await page.waitForFunction(
    () => (window.game.scene.getScene("night") as NightScene).night.chimney.delivered === 1,
  );
  expect(
    await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.chimney.lit),
  ).toBe(false);
  // The shower lands around the hut: what lies within his pull flies to him, the rest lies there.
  await expect.poll(() => loot(page), { timeout: 1500 }).toBeGreaterThanOrEqual(before + SHOWER);
});
