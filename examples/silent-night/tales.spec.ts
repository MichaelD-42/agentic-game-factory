import { expect, test } from "@playwright/test";
import "../../tests/game";
import { NIGHTS } from "./home/nights";
import type { NightScene } from "./night/scene";
import { go, hutWith, shot } from "./steps";

for (const { place } of NIGHTS)
  test(`a little scene plays as he comes by, and gives and takes nothing: ${place}`, async ({
    page,
  }, info) => {
    await hutWith(page, `{"crumbs":5,"nights":"${place}","met":5}`);
    await go(page);
    await page.evaluate(() => {
      const { night: n } = window.game.scene.getScene("night") as NightScene;
      n.safe = 1e9;
      n.joy = -Infinity;
      n.spawnIn = n.marchIn = n.cookies.wait = 1e9;
      n.horde.alive.fill(0);
      n.clock = 10;
      n.chimney.delivered = 3; // no house for a while
    });
    const state = () =>
      page.evaluate(() => {
        const { forest, night: n } = window.game.scene.getScene("night") as NightScene;
        const { stage, stands, t } = forest.vignette;
        return {
          stands,
          t,
          cocoa: n.cocoa,
          crumbs: n.crumbs,
          shown: stage.cast.filter((o) => o.visible).length,
        };
      });
    await expect.poll(async () => (await state()).stands, { timeout: 15_000 }).toBe(true);
    const before = await state();
    expect(before.t).toBe(0); // it waits for him
    await page.evaluate(() => {
      const { forest, night, cameras } = window.game.scene.getScene("night") as NightScene;
      const { x, y } = forest.vignette.stage;
      const { wichtel: w } = night;
      w.x = w.prevX = x + 20;
      w.y = w.prevY = y + Math.min(60, cameras.main.height / 4);
    });
    await expect.poll(async () => (await state()).t, { timeout: 15_000 }).toBeGreaterThan(5);
    await shot(page, info, place);
    const after = await state();
    expect(after).toMatchObject({ stands: true, cocoa: before.cocoa, crumbs: before.crumbs });
    expect(after.shown).toBeGreaterThan(1);
  });
