import { expect, test } from "@playwright/test";
import "../../tests/game";
import { open } from "./steps";
import type { NightScene } from "./night/scene";

test("cookies calm a Humbug, and its crumb flies to the Wichtel", async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.safe = 999; // bumps stay out of this rule
    night.horde.spawnAt(night.wichtel.x + 60, night.wichtel.y);
  });
  await page.waitForFunction(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    return night.pacified > 0 && night.crumbs > 0;
  });
  const { pacified, crumbs } = await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    return { pacified: night.pacified, crumbs: night.crumbs };
  });
  expect(pacified).toBeGreaterThan(0);
  expect(crumbs).toBeGreaterThan(0);
});
