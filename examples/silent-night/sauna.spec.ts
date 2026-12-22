import { expect, test } from "@playwright/test";
import "../../tests/game";
import { go, hutWith, open, shot } from "./steps";
import type { NightScene } from "./night/scene";

test("he goes into the sauna, out of sight, and comes out steaming with a mug more", async ({
  page,
}, info) => {
  await open(page);
  await page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    n.joy = -Infinity;
    n.safe = 1e9;
    n.spawnIn = n.marchIn = 1e9;
    n.cocoa = 2;
    n.clock = 136;
    n.chimney.delivered = 2;
  });
  const state = () =>
    page.evaluate(() => {
      const { treats, night: n, figure } = window.game.scene.getScene("night") as NightScene;
      const { hut, sign } = treats.bath;
      return { stands: hut.visible, sign: sign.visible, seen: figure.sprite.visible, cocoa: n.cocoa };
    });
  await expect.poll(state).toEqual({ stands: true, sign: true, seen: true, cocoa: 2 });
  await page.evaluate(() => {
    const { wichtel: w, sauna: s, horde, finds } = (window.game.scene.getScene("night") as NightScene).night;
    horde.alive.fill(0); // the golden grump, due by now, would stand before him
    finds.golden = -1;
    w.x = w.prevX = s.x - 45;
    w.y = w.prevY = s.y;
  });
  await page.waitForTimeout(1200);
  await shot(page, info, "stands");
  await page.keyboard.down("ArrowRight");
  await expect.poll(state).toEqual({ stands: true, sign: false, seen: false, cocoa: 2 });
  await page.keyboard.up("ArrowRight");
  await shot(page, info, "inside");
  await expect.poll(state).toEqual({ stands: true, sign: false, seen: true, cocoa: 3 });
  await page.waitForTimeout(2000);
  await shot(page, info, "pink");
});

test("the village has a cocoa stand in its place: he stands in its ring while his mug is poured, in sight", async ({
  page,
}, info) => {
  await hutWith(page, `{"crumbs":5,"nights":1,"met":1}`);
  await go(page);
  await page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    Object.assign(n, { joy: -Infinity, safe: 1e9, spawnIn: 1e9, marchIn: 1e9, cocoa: 2, clock: 136 });
    n.chimney.delivered = 2;
  });
  const state = () =>
    page.evaluate(() => {
      const { treats, night: n, figure } = window.game.scene.getScene("night") as NightScene;
      const { hut, sign } = treats.bath;
      return {
        stand: hut.visible && hut.texture.key.startsWith("cocoa"),
        sign: sign.visible ? sign.text : "",
        seen: figure.sprite.visible,
        pouring: n.sauna.held > 0,
        ring: treats.bath.ring.visible,
        cocoa: n.cocoa,
      };
    });
  const stands = { stand: true, sign: "Cocoa: +1 mug", seen: true, ring: true, pouring: false, cocoa: 2 };
  await expect.poll(state).toEqual(stands);
  await page.evaluate(() => {
    const { wichtel: w, sauna: s } = (window.game.scene.getScene("night") as NightScene).night;
    w.x = w.prevX = s.x;
    w.y = w.prevY = s.y;
  });
  await expect.poll(state).toEqual({ ...stands, pouring: true });
  await shot(page, info, "cocoa-stand");
  await expect.poll(state).toEqual({ ...stands, sign: "", ring: false, cocoa: 3 });
});
