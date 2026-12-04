import { expect, type Page } from "@playwright/test";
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

/** Wins the running night: the last delivery wakes the General, and one hit calms him; waits for the won screen. */
export async function win(page: Page) {
  await wake(page);
  await page.evaluate(() => {
    const { horde, general } = (window.game.scene.getScene("night") as NightScene).night;
    horde.hit(general.slot, horde.grump[general.slot]); // a crowd would keep every cookie off him
  });
  await page.waitForFunction(() => window.game.scene.isActive("won"));
}

/** From the hut, a key at its door starts a fresh night. */
export async function door(page: Page) {
  await page.waitForTimeout(800); // the hut ignores keys for a moment
  await page.keyboard.press("Space"); // the door is chosen first
  await page.waitForFunction(
    () => window.game.scene.isActive("night") && !window.game.scene.isActive("home"),
  );
}
