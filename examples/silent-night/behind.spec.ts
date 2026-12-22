import { expect, test } from "@playwright/test";
import "../../tests/game";
import type { NightScene } from "./night/scene";
import { open, shot } from "./steps";

test("a house shows him through while he stands behind it, delivered to or not", async ({ page }, info) => {
  await open(page);
  /** How solid the houses of `key` are drawn with him `up` px above their door. */
  const solid = async (key: string, up: number) => {
    await page.evaluate((up) => {
      const { night: n } = window.game.scene.getScene("night") as NightScene;
      const { chimney: c } = n;
      n.safe = 1e9;
      n.joy = -Infinity;
      n.wichtel.x = c.delivered > 0 ? c.doneX[0] : c.x;
      n.wichtel.y = (c.delivered > 0 ? c.doneY[0] : c.y) - up;
    }, up);
    await page.waitForTimeout(100);
    return page.evaluate(
      (key) =>
        window.game.scene
          .getScene("night")
          .children.list.map((o) => o as Phaser.GameObjects.Image)
          .filter((o) => o.visible && o.texture?.key.startsWith(key))
          .map((o) => o.alpha),
      key,
    );
  };
  await page.waitForFunction(() => (window.game.scene.getScene("night") as NightScene).night.chimney.lit);
  expect(await solid("hut-lit", 40)).toEqual([0.45]);
  await page.evaluate(() => {
    const { chimney: c } = (window.game.scene.getScene("night") as NightScene).night;
    c.doneX[0] = c.x;
    c.doneY[0] = c.y;
    c.delivered = 1;
    c.lit = false;
  });
  expect(await solid("hut-decked", 40)).toEqual([0.45]);
  await shot(page, info, "behind");
  expect(await solid("hut-decked", -20)).toEqual([1]);
});
