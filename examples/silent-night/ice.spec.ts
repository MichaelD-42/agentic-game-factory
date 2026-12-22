import { expect, test } from "@playwright/test";
import "../../tests/game";
import { go, hutWith, shot } from "./steps";
import type { NightScene } from "./night/scene";

test("the lake's ice cracks under him, he splashes in it, and comes ashore blue with every mug", async ({
  page,
}, info) => {
  await hutWith(page, `{"crumbs":5,"nights":"lake","met":2}`);
  await go(page);
  await page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    Object.assign(n, { joy: -Infinity, spawnIn: 1e9, marchIn: 1e9, clock: 10 });
    n.horde.alive.fill(0);
    Object.assign(n.wichtel, { x: 360, y: 300, prevX: 360, prevY: 300 }); // the middle of the biggest ice
  });
  const state = () =>
    page.evaluate(() => {
      const { night: n, figure } = window.game.scene.getScene("night") as NightScene;
      const { bath, cold } = n.cracks;
      const under = figure.sprite.isCropped;
      return { under, wet: bath > 0, cold: cold > 0, cocoa: n.cocoa, cracked: window.sound.played.crack > 0 };
    });
  const { cocoa } = await state();
  await expect.poll(state, { timeout: 25_000, intervals: [50] }).toMatchObject({ cracked: true, wet: false });
  await shot(page, info, "ice-cracks");
  await expect.poll(state, { intervals: [50] }).toMatchObject({ under: true, wet: true });
  await shot(page, info, "ice-in-the-water");
  await expect
    .poll(state, { intervals: [50] })
    .toEqual({ under: false, wet: false, cold: true, cocoa, cracked: true });
  await shot(page, info, "ice-ashore");
});
