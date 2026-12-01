import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import type { HomeScene } from "./home/scene";
import type { NightScene } from "./night/scene";

const shown = (page: Page) => page.evaluate(() => (window.game.scene.getScene("home") as HomeScene).crumbs);

/** Falls asleep with `crumbs` picked up, then a key opens the hut; returns the crumbs it shows. */
async function sleepWith(page: Page, crumbs: number) {
  await page.waitForFunction(() => window.game?.scene.isActive("night"));
  await page.evaluate((crumbs) => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.crumbs = crumbs;
    night.cocoa = 1;
    night.horde.spawnAt(night.wichtel.x, night.wichtel.y);
  }, crumbs);
  await page.waitForFunction(() => window.game.scene.isActive("sleepy"));
  await page.waitForTimeout(1500); // the sleepy screen ignores keys for a moment
  await page.keyboard.press("Space");
  await page.waitForFunction(() => window.game.scene.isActive("home"));
  return shown(page);
}

/** A key at the hut's door starts a fresh night. */
async function door(page: Page) {
  await page.waitForTimeout(800); // the hut ignores keys for a moment, too
  await page.keyboard.press("Space");
  await page.waitForFunction(
    () => window.game.scene.isActive("night") && !window.game.scene.isActive("home"),
  );
  expect(await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.cocoa)).toBe(5);
}

test("the hut keeps a night's crumbs across a reload, and its door starts a fresh night", async ({
  page,
}) => {
  await page.goto("/examples/silent-night/");
  expect(await sleepWith(page, 7)).toBe(7);
  await page.reload(); // with crumbs saved, the game opens on the hut
  await page.waitForFunction(() => window.game?.scene.isActive("home"));
  expect(await shown(page)).toBe(7);
  await door(page);
  expect(await sleepWith(page, 3)).toBe(10);
  await door(page);
});
