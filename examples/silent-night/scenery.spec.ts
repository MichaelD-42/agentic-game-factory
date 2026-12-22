import { expect, test } from "@playwright/test";
import "../../tests/game";
import { go, hutWith, open, shot } from "./steps";
import type { NightScene } from "./night/scene";
import { SETS } from "./night/furnish";
import { kindOf, looksOf } from "./night/scenery";

const GROUNDS = [
  "woods",
  "village",
  "forest",
  "lake",
  "market",
  "bakery",
  "mountain",
  "factory",
  "castle",
] as const;

for (const [night, ground] of GROUNDS.entries())
  test(`night ${night + 1} shows its own background props, at least four kinds in a view`, async ({
    page,
  }, info) => {
    if (night === 0) await open(page);
    else {
      await hutWith(page, `{"crumbs":5,"nights":${night},"met":${night}}`);
      await go(page);
    }
    const keys = SETS[ground].flatMap(looksOf);
    const views = await page.evaluate(async (keys) => {
      const scene = window.game.scene.getScene("night") as NightScene;
      const { night: n } = scene;
      n.safe = 1e9;
      n.horde.alive.fill(0);
      n.horde.count = 0;
      n.spawnIn = n.marchIn = Infinity;
      const views: string[][] = [];
      for (let y = 100; y < 1700; y += 250)
        // a row past the ground's 1536 px: six leave a strip unseen
        for (let x = 200; x < 1536; x += 400) {
          n.clock = 0; // no house lights: it would hide the lake's only tent where it lands on it
          n.chimney.lit = false;
          n.wichtel.x = n.wichtel.prevX = x;
          n.wichtel.y = n.wichtel.prevY = y;
          for (let k = 0; k < 12; k++) await new Promise((done) => requestAnimationFrame(done));
          const { worldView } = scene.cameras.main;
          views.push(
            scene.children.list
              .map((o) => o as Phaser.GameObjects.Image)
              // a moving prop's frames are `<key>~1` and on
              .filter((o) => o.visible && worldView.contains(o.x, o.y - 4))
              .map((o) => (o.texture?.key ?? "").split("~")[0])
              .filter((key) => keys.includes(key)),
          );
        }
      return views;
    }, keys);
    const kinds = views.map((view) => new Set(view.map(kindOf)).size).sort((a, b) => a - b);
    console.log(ground, "kinds in a view:", kinds.join(" "));
    expect(new Set(views.flat().map(kindOf))).toEqual(new Set(SETS[ground]));
    expect(kinds[Math.floor(kinds.length / 2)]).toBeGreaterThanOrEqual(4);
    await shot(page, info, `props-${night + 1}`);
  });
