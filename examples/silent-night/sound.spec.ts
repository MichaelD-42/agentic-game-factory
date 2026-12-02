import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { open, win } from "./steps";
import type { NightScene } from "./night/scene";
import type { HomeScene } from "./home/scene";
import { joyFor } from "./night/gifts";
import type { Sound } from "./night/sound";

const played = (page: Page, sound: Sound) => page.evaluate((s) => window.sound.played[s], sound);

/** Waits until `sound` has played once more than before `act`. */
async function hears(page: Page, sound: Sound, act: () => Promise<unknown>) {
  const before = await played(page, sound);
  await act();
  await expect.poll(() => played(page, sound)).toBeGreaterThan(before);
}

test("every event of a night plays its sound", async ({ page }) => {
  await open(page);
  const start = await page.evaluate(() => {
    const n = (window.game.scene.getScene("night") as NightScene).night;
    n.safe = 999;
    n.joy = -Infinity; // no cards until their step
    n.horde.spawnAt(n.wichtel.x + 60, n.wichtel.y);
    return { ...window.sound.played };
  });
  for (const sound of ["throw", "pacify", "crumb"] as const)
    await expect.poll(() => played(page, sound)).toBeGreaterThan(start[sound]);
  await hears(page, "bump", () =>
    page.evaluate(() => {
      const n = (window.game.scene.getScene("night") as NightScene).night;
      n.safe = 0;
      n.horde.spawnAt(n.wichtel.x, n.wichtel.y);
    }),
  );
  await hears(page, "levelUp", () =>
    page.evaluate((need) => {
      const { night } = window.game.scene.getScene("night") as NightScene;
      night.safe = 999;
      night.joy = need;
    }, joyFor(1)),
  );
  await page.waitForTimeout(400); // the cards ignore input for a moment
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => !window.game.scene.isActive("cards"));
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.joy = -Infinity; // no more cards
    night.clock = 14.5; // just before the first chimney lights
  });
  await page.waitForFunction(() => (window.game.scene.getScene("night") as NightScene).night.chimney.lit);
  await hears(page, "deliver", () =>
    page.evaluate(() => {
      const { chimney, wichtel } = (window.game.scene.getScene("night") as NightScene).night;
      chimney.carrying = true;
      wichtel.x = wichtel.prevX = chimney.x; // he stands in the ring until the gift goes down
      wichtel.y = wichtel.prevY = chimney.y;
    }),
  );
  const before = await page.evaluate(() => ({ ...window.sound.played }));
  await win(page); // the last delivery wakes the General, then he is calmed
  for (const sound of ["boss", "win"] as const)
    expect(await played(page, sound)).toBeGreaterThan(before[sound]);
});

test("the last bump plays the sleepy sound, and M on the sleepy screen only mutes", async ({ page }) => {
  await open(page);
  await hears(page, "sleep", () =>
    page.evaluate(() => {
      const n = (window.game.scene.getScene("night") as NightScene).night;
      n.cocoa = 1;
      n.horde.spawnAt(n.wichtel.x, n.wichtel.y);
    }),
  );
  await page.waitForTimeout(1500); // past the screen's deaf moment, when any other key goes home
  await page.keyboard.press("m");
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.game.scene.isActive("sleepy"))).toBe(true);
  expect(await page.evaluate(() => window.sound.muted)).toBe(true);
});

test("M mutes, and the mute survives a reload; the hut's speaker unmutes", async ({ page }) => {
  await open(page);
  expect(await page.evaluate(() => window.sound.muted)).toBe(false);
  await page.keyboard.press("m");
  expect(await page.evaluate(() => window.sound.muted)).toBe(true);
  await page.evaluate(() => localStorage.setItem("silent-night", '{"crumbs":1}')); // open on the hut
  await page.reload();
  await page.waitForFunction(() => window.game?.scene.isActive("home"));
  expect(await page.evaluate(() => window.sound.muted)).toBe(true);
  await page.waitForTimeout(800); // the hut ignores input for a moment
  const at = await page.evaluate(() => {
    const home = window.game.scene.getScene("home") as HomeScene;
    const { x, y } = home.speaker.getCenter();
    const zoom = window.game.scale.displayScale;
    const box = window.game.canvas.getBoundingClientRect();
    return { x: box.left + x / zoom.x, y: box.top + y / zoom.y };
  });
  await page.mouse.click(at.x, at.y);
  expect(await page.evaluate(() => window.sound.muted)).toBe(false);
});
