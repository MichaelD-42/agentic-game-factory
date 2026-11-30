import { expect, test } from "@playwright/test";
import "../../tests/game";
import type { NightScene } from "./night/scene";

test("at minute two the wave changes and nutcrackers march in", async ({ page }) => {
  await page.goto("/examples/silent-night/");
  await page.waitForFunction(() => window.game?.scene.isActive("night"));
  const before = await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.safe = 1e9; // bumps stay out of this rule
    night.joy = -Infinity; // so do level-ups
    night.clock = 119.5; // fast-forward to the end of minute 1
    return night.wave;
  });
  expect(before).toBeLessThan(2);
  await page.waitForFunction(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    return night.wave === 2 && night.horde.kind.some((kind, i) => kind === 1 && night.horde.alive[i] === 1);
  });
});
