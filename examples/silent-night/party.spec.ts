import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { open, shot } from "./steps";
import type { NightScene } from "./night/scene";

/** A quiet night with `count` grumps on one spot 90 px off, all calmed at once, the Wichtel out of every rule's way. */
const calm = (page: Page, count: number) =>
  page.evaluate((count) => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    n.safe = 1e9;
    n.joy = -Infinity;
    n.cookies.wait = n.spawnIn = n.marchIn = 1e9;
    n.horde.alive.fill(0);
    n.horde.count = 0;
    for (let k = 0; k < count; k++) n.horde.spawnAt(n.wichtel.x + 80 + k * 4, n.wichtel.y + (k % 3) * 8);
    n.horde.calm.fill(0.5, 0, count); // their waddle is nearly over
  }, count);

/** The party's guests shown, and whether its tree stands. */
const party = (page: Page) =>
  page.evaluate(() => {
    const { tree, guests } = (window.game.scene.getScene("night") as NightScene).forest.party;
    return {
      tree: tree.visible && tree.texture.key !== "__MISSING",
      guests: guests.filter((guest) => guest.visible).length,
    };
  });

test("calmed grumps gather round a tree and dance, at most 8, until the Wichtel is far away", async ({
  page,
}, info) => {
  await open(page);
  expect(await party(page)).toEqual({ tree: false, guests: 0 });
  await calm(page, 12);
  await expect.poll(() => party(page)).toEqual({ tree: true, guests: 8 });
  await page.waitForTimeout(1500);
  await shot(page, info, "party");
  expect(await page.evaluate(() => window.sound.played.party)).toBe(1);
  await page.evaluate(() => {
    const { wichtel: w } = (window.game.scene.getScene("night") as NightScene).night;
    w.x = w.prevX = w.x + 2000;
  });
  await expect.poll(() => party(page)).toEqual({ tree: false, guests: 0 });
});

test("two calmed grumps are no party yet", async ({ page }) => {
  await open(page);
  await calm(page, 2);
  await expect.poll(() => party(page)).toEqual({ tree: false, guests: 2 });
  await page.waitForTimeout(2000);
  expect(await party(page)).toEqual({ tree: false, guests: 2 });
});
