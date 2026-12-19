import { expect, test } from "@playwright/test";
import "../../tests/game";
import { open } from "./steps";
import type { NightScene } from "./night/scene";

test("at 1:00 the wave changes and nutcrackers march in, none before", async ({ page }) => {
  await open(page);
  const before = await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.safe = 1e9; // bumps stay out of this rule
    night.joy = -Infinity; // so do level-ups
    night.clock = 59.5; // fast-forward to the end of the first minute
    return {
      wave: night.wave,
      marching: night.horde.kind.some((kind, i) => kind === 1 && night.horde.alive[i] === 1),
    };
  });
  expect(before).toEqual({ wave: 0, marching: false });
  await page.waitForFunction(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    return night.wave === 1 && night.horde.kind.some((kind, i) => kind === 1 && night.horde.alive[i] === 1);
  });
});
