import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { door, open } from "./steps";
import type { HomeScene } from "./home/scene";
import type { NightScene } from "./night/scene";

const shown = (page: Page) =>
  page.evaluate(() => (window.game.scene.getScene("home") as HomeScene).stash.crumbs);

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

const cocoa = (page: Page) =>
  page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.cocoa);

test("the hut keeps a night's crumbs across a reload, and its door starts a fresh night", async ({
  page,
}) => {
  await open(page);
  expect(await sleepWith(page, 7)).toBe(7);
  await page.reload(); // with crumbs saved, the game opens on the hut
  await page.waitForFunction(() => window.game?.scene.isActive("home"));
  expect(await shown(page)).toBe(7);
  await door(page);
  expect(await cocoa(page)).toBe(5);
  expect(await sleepWith(page, 3)).toBe(10);
  await door(page);
  expect(await cocoa(page)).toBe(5);
});

test("crumbs kept buy warmer cocoa in the hut, and the next night starts with an extra mug", async ({
  page,
}) => {
  await page.goto("/examples/silent-night/");
  await page.evaluate(() => localStorage.setItem("silent-night", '{"crumbs":100}'));
  await page.reload();
  await page.waitForFunction(() => window.game?.scene.isActive("home"));
  await page.waitForTimeout(800); // the hut ignores keys for a moment
  await page.keyboard.press("ArrowRight"); // from the door round to the first card, warmer cocoa
  await page.keyboard.press("Enter");
  expect(await shown(page)).toBe(40);
  await page.reload(); // the buy is saved
  await page.waitForFunction(() => window.game?.scene.isActive("home"));
  expect(await shown(page)).toBe(40);
  await door(page);
  expect(await cocoa(page)).toBe(6);
});

test("a mouse resting on a card does not stop Enter from starting the night", async ({ page }) => {
  await page.goto("/examples/silent-night/");
  await page.evaluate(() => localStorage.setItem("silent-night", '{"crumbs":12}')); // too few to buy anything
  await page.reload();
  await page.waitForFunction(() => window.game?.scene.isActive("home"));
  await page.waitForTimeout(800); // the hut ignores input for a moment
  const [x, y] = await page.evaluate(() => {
    const { scale } = window.game;
    const { left, top } = scale.canvas.getBoundingClientRect();
    const px = (art: number) => art * scale.zoom;
    return [left + px(scale.width / 2 - 40), top + px(scale.height / 4 + 140)]; // the magnet's card
  });
  await page.mouse.move(x, y);
  await page.mouse.move(x + 4, y);
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => window.game.scene.isActive("night"), undefined, { timeout: 3000 });
});
