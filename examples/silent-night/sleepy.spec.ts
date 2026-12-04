import { expect, test } from "@playwright/test";
import "../../tests/game";
import { open, wake } from "./steps";
import type { NightScene } from "./night/scene";

test("the last bump puts the Wichtel to sleep, and a key opens the hut", async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.cocoa = 1;
    night.horde.spawnAt(night.wichtel.x, night.wichtel.y);
  });
  await page.waitForFunction(() => window.game.scene.isActive("sleepy"));
  await page.waitForTimeout(1500); // the sleepy screen ignores keys for a moment, so a held arrow can't skip it
  await page.keyboard.press("Space");
  await page.waitForFunction(
    () => window.game.scene.isActive("home") && !window.game.scene.isActive("sleepy"),
  );
});

test("an arrow held through the last bump does not skip the sleepy screen", async ({ page }) => {
  await open(page);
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

test("asleep in the General's fight, the screen says how grumpy he still was", async ({ page }) => {
  await open(page);
  await wake(page);
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    const { horde, general } = night;
    horde.grump[general.slot] = horde.full[general.slot] / 4;
    night.cocoa = 1;
    night.safe = 0;
    night.horde.spawnAt(night.wichtel.x, night.wichtel.y);
  });
  await page.waitForFunction(() => window.game.scene.isActive("sleepy"));
  const lines = await page.evaluate(() =>
    window.game.scene
      .getScene("sleepy")
      .children.list.flatMap((o) => (o as Phaser.GameObjects.Container).list ?? [])
      .map((o) => (o as Phaser.GameObjects.Text).text),
  );
  expect(lines).toContain("The General was still 25% grumpy.");
});
