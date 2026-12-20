import { expect, test } from "@playwright/test";
import "../../tests/game";
import { go, hutWith, shot } from "./steps";
import type { NightScene } from "./night/scene";

for (const [night, keys] of [
  [2, ["snowman", "lamp", "fence", "well"]],
  [3, ["reeds", "hole", "boat"]],
  [4, ["crate", "gears", "toys"]],
  [5, ["statue", "banner", "brazier"]],
] as const)
  test(`night ${night} shows its own background props`, async ({ page }, info) => {
    await hutWith(page, `{"crumbs":5,"nights":${night - 1},"met":${night - 1}}`);
    await go(page);
    const seen = await page.evaluate(async (keys) => {
      const scene = window.game.scene.getScene("night") as NightScene;
      const { night: n } = scene;
      n.safe = 1e9;
      n.horde.alive.fill(0);
      n.horde.count = 0;
      n.spawnIn = n.marchIn = Infinity;
      const seen = new Set<string>();
      const shown = () => {
        const { worldView } = scene.cameras.main;
        return scene.children.list
          .map((o) => o as Phaser.GameObjects.Image)
          .filter(
            (o) => o.visible && keys.some((k) => k === o.texture?.key) && worldView.contains(o.x, o.y - 4),
          )
          .map((o) => o.texture.key);
      };
      let best = { count: 0, x: 0, y: 0 };
      const walk = async (x: number, y: number) => {
        n.wichtel.x = n.wichtel.prevX = x;
        n.wichtel.y = n.wichtel.prevY = y;
        for (let k = 0; k < 12; k++) await new Promise((done) => requestAnimationFrame(done));
      };
      for (let y = 200; y < 1536; y += 300)
        for (let x = 200; x < 1536; x += 400) {
          await walk(x, y);
          const here = new Set(shown());
          here.forEach((k) => seen.add(k));
          if (here.size * 10 + shown().length > best.count)
            best = { count: here.size * 10 + shown().length, x, y };
        }
      await walk(best.x, best.y);
      return [...seen];
    }, keys);
    expect(new Set(seen)).toEqual(new Set(keys));
    await page.waitForTimeout(900);
    await shot(page, info, `props-${night}`);
  });
