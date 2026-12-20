import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { hut, open, win } from "./steps";
import type { NightScene } from "./night/scene";
import type { HomeScene } from "./home/scene";
import { DELIVERIES } from "./night/chimneys";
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
  await hears(page, "take", () => page.keyboard.press("Enter"));
  await page.waitForFunction(() => !window.game.scene.isActive("cards"));
  await hears(page, "lit", () =>
    page.evaluate(() => {
      const { night } = window.game.scene.getScene("night") as NightScene;
      night.joy = -Infinity; // no more cards
      night.clock = 14.5; // just before the first chimney lights
    }),
  );
  await hears(page, "gift", () =>
    page.evaluate(() => {
      const { chimney, wichtel } = (window.game.scene.getScene("night") as NightScene).night;
      wichtel.x = wichtel.prevX = chimney.sleighX;
      wichtel.y = wichtel.prevY = chimney.sleighY;
    }),
  );
  await hears(page, "deliver", () =>
    page.evaluate(() => {
      const { chimney, wichtel } = (window.game.scene.getScene("night") as NightScene).night;
      wichtel.x = wichtel.prevX = chimney.x; // he stands in the ring until the gift goes down
      wichtel.y = wichtel.prevY = chimney.y;
    }),
  );
});

test("the General's waking, telegraph, charge and calming each play their sound", async ({ page }) => {
  await open(page);
  await hears(page, "boss", () =>
    page.evaluate((delivered) => {
      const { night } = window.game.scene.getScene("night") as NightScene;
      night.safe = 1e9;
      night.chimney.delivered = delivered; // the last delivery wakes the General
    }, DELIVERIES),
  );
  await hears(page, "telegraph", () =>
    page.evaluate(() => {
      const { horde, general, wichtel } = (window.game.scene.getScene("night") as NightScene).night;
      horde.x[general.slot] = wichtel.x + 100; // near enough to charge
      horde.y[general.slot] = wichtel.y;
    }),
  );
  await hears(page, "charge", () => Promise.resolve()); // a second after the telegraph
  await hears(page, "win", () => win(page));
});

test("a hit crunches, a grump near him mutters, and the music steps back for a boss and returns", async ({
  page,
}) => {
  await open(page);
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.safe = 1e9;
    night.joy = -Infinity;
    night.horde.spawnAt(night.wichtel.x + 60, night.wichtel.y);
    night.horde.grump.fill(1e4); // every grump takes hits and stays grumpy
  });
  await expect.poll(() => played(page, "hit")).toBeGreaterThan(0);
  await expect.poll(() => played(page, "grumble"), { timeout: 15000 }).toBeGreaterThan(0);
  const bed = () => page.evaluate(() => window.sound.bed);
  expect(await bed()).toBe(1);
  await page.evaluate((delivered) => {
    (window.game.scene.getScene("night") as NightScene).night.chimney.delivered = delivered;
  }, DELIVERIES);
  await expect.poll(bed).toBeLessThan(0.5);
  await expect.poll(bed).toBeGreaterThan(0.95);
});

test("the hut clicks on a choice, a buy, a refused buy and its door", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("silent-night", '{"crumbs":150}'));
  await page.goto("/examples/silent-night/");
  await hut(page);
  await page.waitForTimeout(800); // the hut ignores input for a moment
  await hears(page, "choose", () => page.keyboard.press("ArrowRight")); // cocoa, 210 crumbs
  await hears(page, "refuse", () => page.keyboard.press("Enter"));
  await page.keyboard.press("ArrowRight"); // the magnet, 140
  await hears(page, "take", () => page.keyboard.press("Enter"));
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await hears(page, "door", () => page.keyboard.press("Enter"));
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
  await page.evaluate(() => localStorage.setItem("silent-night", '{"crumbs":1}')); // a save, so the menu continues to the hut
  await page.reload();
  await hut(page);
  expect(await page.evaluate(() => window.sound.muted)).toBe(true);
  await page.waitForTimeout(800); // the hut ignores input for a moment
  const at = await page.evaluate(() => {
    const home = window.game.scene.getScene("home") as HomeScene;
    const { x, y } = home.speaker.icon.getCenter();
    const zoom = window.game.scale.displayScale;
    const box = window.game.canvas.getBoundingClientRect();
    return { x: box.left + x / zoom.x, y: box.top + y / zoom.y };
  });
  await page.mouse.click(at.x, at.y);
  expect(await page.evaluate(() => window.sound.muted)).toBe(false);
});

test.describe("on a phone", () => {
  test.use({ hasTouch: true });

  test("a second thumb taps the speaker while the first steers", async ({ page }) => {
    await open(page);
    const speaker = await page.evaluate(() => {
      const { icon } = (window.game.scene.getScene("night") as NightScene).speaker;
      const { x, y } = icon.getCenter();
      const { zoom } = window.game.scale;
      const box = window.game.canvas.getBoundingClientRect();
      return { x: box.left + x * zoom, y: box.top + y * zoom };
    });
    const stick = { x: 100, y: 300, id: 1 };
    const touch = await page.context().newCDPSession(page);
    await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [stick] });
    await page.waitForTimeout(100);
    await touch.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [stick, { ...speaker, id: 2 }],
    });
    await expect.poll(() => page.evaluate(() => window.sound.muted)).toBe(true);
  });
});
