import { parse } from "./home/stash";
import { planted } from "./planted";
import { expect, type Page, type TestInfo } from "@playwright/test";
import type { HomeScene } from "./home/scene";
import type { NightScene } from "./night/scene";
import { DELIVERIES } from "./night/chimneys";

/** Opens the game as a new player and walks through the menu and the story into the first night. */
export async function open(page: Page) {
  await page.goto("/examples/silent-night/");
  await page.waitForFunction(() => window.game?.scene.isActive("menu"));
  // the menu and the story ignore keys for a moment on game time, which a slow start stretches: press until a night runs
  await expect
    .poll(
      async () => {
        await page.keyboard.press("Space");
        return page.evaluate(() => window.game.scene.isActive("night"));
      },
      { intervals: [200] }, // the default slows to a press a second, too few for five beats
    )
    .toBe(true);
  await page.evaluate(() => {
    const { controls, night } = window.game.scene.getScene("night") as NightScene;
    controls.waiting = false; // a new player's night waits for a first step
    night.chimney.first = false; // and its grumps for a first gift
  });
}

/** From the menu a saved game opens on, Continue opens the hut. */
export async function hut(page: Page) {
  await page.waitForFunction(() => window.game?.scene.isActive("menu"));
  await expect
    .poll(
      async () => {
        await page.keyboard.press("Enter"); // ignored for a moment, and by the hut's first moment
        return page.evaluate(() => window.game.scene.isActive("home"));
      },
      { intervals: [200] },
    )
    .toBe(true);
}

/** Wakes the General, with bumps and level-ups out of the way. */
export async function wake(page: Page) {
  await page.evaluate((delivered) => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.safe = 1e9;
    night.joy = -Infinity;
    night.chimney.delivered = delivered;
  }, DELIVERIES);
  await page.waitForFunction(
    () => (window.game.scene.getScene("night") as NightScene).night.general.state !== "asleep",
  );
}

/** Sets the woken boss 130 px beside the Wichtel: his walk in from off screen alone takes most of a test's time. */
export const near = (page: Page) =>
  page.evaluate(() => {
    const { horde, general, wichtel: w } = (window.game.scene.getScene("night") as NightScene).night;
    horde.x[general.slot] = w.x + 130;
    horde.y[general.slot] = w.y;
  });

/** Wins the running night: the last delivery wakes the General, and one hit calms him; waits for the won screen. */
export async function win(page: Page) {
  await wake(page);
  await page.evaluate(() => {
    const { horde, general } = (window.game.scene.getScene("night") as NightScene).night;
    horde.least = 0; // past his shortest fight
    horde.hit(general.slot, horde.grump[general.slot]); // a crowd would keep every cookie off him
  });
  await page.waitForFunction(() => window.game.scene.isActive("won"));
}

/** From the hut, a key at its door opens the night map. */
export async function door(page: Page) {
  await page.waitForTimeout(800); // the hut ignores keys for a moment
  await page.keyboard.press("Space"); // the door is chosen first
  await page.waitForFunction(() => window.game.scene.isActive("map") && !window.game.scene.isActive("home"));
}

/** From the hut, through the door and the map, a fresh night of the night the map chooses first. */
export async function go(page: Page) {
  await door(page);
  await page.keyboard.press("Space");
  await page.waitForFunction(() => window.game.scene.isActive("night") && !window.game.scene.isActive("map"));
}

/** The crumbs the hut shows. */
export const shown = (page: Page) =>
  page.evaluate(() => (window.game.scene.getScene("home") as HomeScene).stash.crumbs);

/** Falls asleep with `crumbs` picked up, then a key opens the hut; returns the crumbs it shows. */
export async function sleepWith(page: Page, crumbs: number) {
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

/** Opens the hut on a save as `planted` takes it, past its deaf moment. */
export async function hutWith(page: Page, save: string) {
  await page.goto("/examples/silent-night/");
  await page.evaluate((save) => localStorage.setItem("silent-night", save), planted(save));
  await page.reload();
  await hut(page);
  await page.waitForTimeout(800); // the hut ignores keys for a moment
}

/** Saves a screenshot of an effect for the person to judge, in `test-results/`. */
export const shot = (page: Page, info: TestInfo, name: string) =>
  page.screenshot({ path: info.outputPath(`${name}.png`) });

/** The save as the game reads it. */
export async function stashed(page: Page) {
  return parse(await page.evaluate(() => localStorage.getItem("silent-night")));
}
