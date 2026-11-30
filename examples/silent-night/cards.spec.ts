import { expect, test } from "@playwright/test";
import "../../tests/game";
import type { NightScene } from "./night/scene";
import { joyFor } from "./night/gifts";

test("a full joy bar shows three cards; Enter takes the chosen one and the night goes on", async ({
  page,
}) => {
  await page.goto("/examples/silent-night/");
  await page.waitForFunction(() => window.game?.scene.isActive("night"));
  const first = await page.evaluate((need) => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.safe = 999; // bumps stay out of this rule
    night.joy = need; // exactly one full bar: the next step opens the cards
    return night.level;
  }, joyFor(1));
  await page.waitForFunction(() => window.game.scene.isActive("cards"));
  const { offer, tiers, clock } = await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    return { offer: [...night.offer], tiers: { ...night.tiers }, clock: night.clock };
  });
  expect(offer).toHaveLength(3);
  await page.waitForTimeout(400); // the cards ignore input for a moment, so a key meant for the night can't pick
  expect(await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.clock)).toBe(
    clock,
  );
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await page.waitForFunction(
    () => window.game.scene.isActive("night") && !window.game.scene.isActive("cards"),
  );
  const after = await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    return { level: night.level, tiers: { ...night.tiers }, open: night.offer.length };
  });
  expect(after.level).toBe(first + 1);
  expect(after.open).toBe(0);
  const taken = offer[1] as keyof typeof tiers;
  expect(after.tiers[taken]).toBe(tiers[taken] + 1);
});
