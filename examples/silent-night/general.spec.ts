import { expect, test } from "@playwright/test";
import "../../tests/game";
import type { NightScene } from "./night/scene";
import { DELIVERIES } from "./night/chimneys";

test("after the last delivery the General telegraphs, charges and stands open, and pacifying him wins the night", async ({
  page,
}) => {
  await page.goto("/examples/silent-night/");
  await page.waitForFunction(() => window.game?.scene.isActive("night"));
  await page.evaluate((delivered) => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.safe = 1e9; // bumps stay out of this rule
    night.joy = -Infinity; // so do level-ups
    night.chimney.delivered = delivered;
  }, DELIVERIES);
  const seen: string[] = [];
  await expect
    .poll(
      async () => {
        const state = await page.evaluate(
          () => (window.game.scene.getScene("night") as NightScene).night.general.state,
        );
        if (seen.at(-1) !== state) seen.push(state);
        return seen.join(" ");
      },
      { timeout: 20_000, intervals: [50] },
    )
    .toContain("telegraph charge open");
  await page.evaluate(() => {
    const { horde, general } = (window.game.scene.getScene("night") as NightScene).night;
    horde.hit(general.slot, horde.grump[general.slot]); // a crowd would keep every cookie off him
  });
  await page.waitForFunction(() => (window.game.scene.getScene("night") as NightScene).night.won);
  await page.waitForFunction(() => window.game.scene.isActive("won"));
});
