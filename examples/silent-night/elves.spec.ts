import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { door, open, win } from "./steps";
import type { HomeScene } from "./home/scene";
import type { NightScene } from "./night/scene";

const pool = (page: Page) =>
  page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.pool);

test("the first won night frees Elf Aino: she stays in the hut across a reload, and her snowball hug joins the pool", async ({
  page,
}) => {
  await open(page);
  expect(await pool(page)).not.toContain("hug");
  await win(page);
  await page.reload(); // a won night is saved: the game opens on the hut
  await page.waitForFunction(() => window.game?.scene.isActive("home"));
  expect(await page.evaluate(() => (window.game.scene.getScene("home") as HomeScene).elves)).toEqual([
    "Aino",
  ]);
  await door(page);
  expect(await pool(page)).toContain("hug");
});
