import { expect, test } from "@playwright/test";
import { shoot } from "../../tests/game";
import { open } from "./steps";
import type { NightScene } from "./night/scene";

test("his lantern warms the snow round him, the dark lies at the edges, and a boss about to strike glows", async ({
  page,
}) => {
  await open(page);
  const pools = await page.evaluate(async () => {
    const { night: n, forest } = window.game.scene.getScene("night") as NightScene;
    n.safe = n.cookies.wait = n.spawnIn = n.marchIn = 1e9;
    n.joy = -Infinity;
    n.horde.alive.fill(0);
    const frame = () => new Promise((done) => window.game.events.once("postrender", done));
    await frame();
    await frame();
    const before = forest.light.pools;
    const { general: g } = n;
    n.horde.spawnAt(n.wichtel.x + 90, n.wichtel.y);
    const slot = n.horde.alive.indexOf(1);
    Object.assign(g, { slot, state: "telegraph" });
    await frame();
    await frame();
    const warned = forest.light.pools;
    g.slot = -1;
    n.horde.alive.fill(0);
    await frame();
    await frame();
    return { before, warned };
  });
  expect(pools.warned).toBe(pools.before + 1);
  await shoot(page);
  /** The middle red and blue of a patch at (x, y), shares of the view: the median, so flakes and grumps do not count. */
  const patch = (x: number, y: number) =>
    page.evaluate(
      ([x, y]) => {
        const { data, width, height } = window.shot;
        const of = [[] as number[], [] as number[]];
        for (let dy = -20; dy < 20; dy++)
          for (let dx = -20; dx < 20; dx++) {
            const at = (Math.round(y * height + dy) * width + Math.round(x * width + dx)) * 4;
            of[0].push(data[at]);
            of[1].push(data[at + 2]);
          }
        const [red, blue] = of.map((all) => all.sort((a, b) => a - b)[all.length >> 1]);
        return { red, blue };
      },
      [x, y],
    );
  const near = await patch(0.54, 0.46);
  const far = await patch(0.97, 0.5);
  expect(near.red).toBeGreaterThan(far.red * 1.5);
  expect(near.red / near.blue).toBeGreaterThan((far.red / far.blue) * 1.2);
});
