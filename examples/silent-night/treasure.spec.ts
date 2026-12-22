import { expect, test } from "@playwright/test";
import "../../tests/game";
import { hutWith, open, shot } from "./steps";
import type { HomeScene } from "./home/scene";
import type { NightScene } from "./night/scene";

test("the night's hidden ornament, once walked onto, is told and kept at once", async ({ page }, info) => {
  await open(page);
  await page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    n.safe = 1e9;
    n.joy = -Infinity;
    n.spawnIn = n.marchIn = 1e9;
    n.clock = 31;
    n.chimney.delivered = 3; // no house for a while
  });
  const state = () =>
    page.evaluate(() => {
      const { treats, night } = window.game.scene.getScene("night") as NightScene;
      return { lies: treats.hunt.image.visible, told: treats.hunt.news.visible, found: night.treasure.found };
    });
  await expect.poll(state).toEqual({ lies: true, told: false, found: false });
  await page.evaluate(() => {
    const { wichtel: w, treasure: t } = (window.game.scene.getScene("night") as NightScene).night;
    w.x = w.prevX = t.x - 40;
    w.y = w.prevY = t.y;
  });
  await page.waitForTimeout(1200);
  await shot(page, info, "lies");
  await page.keyboard.down("ArrowRight");
  await expect.poll(state).toEqual({ lies: false, told: true, found: true });
  await page.keyboard.up("ArrowRight");
  await page.waitForTimeout(300);
  await shot(page, info, "told");
  expect(await page.evaluate(() => localStorage.getItem("silent-night"))).toContain('"hung":1');
});

test("the hut's tree shows the ornaments found", async ({ page }, info) => {
  for (const [hung, count] of [
    [0, 0],
    [63, 6],
  ]) {
    await hutWith(page, `{"crumbs":100,"nights":6,"met":5,"hung":${hung}}`);
    expect(
      await page.evaluate(
        () =>
          (window.game.scene.getScene("home") as HomeScene).trimmings.treasures.filter((o) => o.visible)
            .length,
      ),
    ).toBe(count);
  }
  await page.waitForTimeout(700);
  await shot(page, info, "tree");
});
