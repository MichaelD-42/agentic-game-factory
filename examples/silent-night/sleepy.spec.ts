import { expect, test } from "@playwright/test";
import "../../tests/game";
import type { NightScene } from "./night/scene";

test("the last bump puts the Wichtel to sleep, and a key starts a fresh night", async ({ page }) => {
  await page.goto("/examples/silent-night/");
  await page.waitForFunction(() => window.game?.scene.isActive("night"));
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.cocoa = 1;
    night.horde.spawnAt(night.wichtel.x, night.wichtel.y);
  });
  await page.waitForFunction(() => window.game.scene.isActive("sleepy"));
  await page.waitForTimeout(1500); // the sleepy screen ignores keys for a moment, so a held arrow can't skip it
  await page.keyboard.press("Space");
  await page.waitForFunction(
    () => window.game.scene.isActive("night") && !window.game.scene.isActive("sleepy"),
  );
  expect(await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.cocoa)).toBe(5);
});

test("an arrow held through the last bump does not skip the sleepy screen", async ({ page }) => {
  await page.goto("/examples/silent-night/");
  await page.waitForFunction(() => window.game?.scene.isActive("night"));
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.cocoa = 1;
    night.horde.spawnAt(night.wichtel.x, night.wichtel.y);
  });
  await page.waitForFunction(() => window.game.scene.isActive("sleepy"));
  for (let i = 0; i < 80; i++) {
    // 2.4 s: past the screen's deaf moment, so only the repeat filter keeps it up
    await page.keyboard.down("ArrowRight"); // a second down on a held key is the browser's auto-repeat
    await page.waitForTimeout(30);
  }
  expect(await page.evaluate(() => window.game.scene.isActive("sleepy"))).toBe(true);
  await page.keyboard.up("ArrowRight");
});
