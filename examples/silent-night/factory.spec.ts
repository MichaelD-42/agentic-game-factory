import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { go, hutWith, near, shot, wake } from "./steps";
import type { NightScene } from "./night/scene";
import { KEY, MARCH, NUTCRACKER } from "./night/horde";
import { nth } from "./home/nights";

/** The toy factory, from a save with every night before it won: the map chooses it first. No grump comes. */
async function factory(page: Page) {
  await hutWith(page, '{"crumbs":5,"nights":"factory","met":4}');
  await go(page);
  expect(await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).played)).toBe(
    nth("factory"),
  );
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.horde.alive.fill(0);
    night.horde.count = 0;
    night.spawnIn = night.marchIn = Infinity;
    night.joy = -Infinity; // level-ups stay out of these rules
    night.safe = 1e9;
  });
}

test("a belt carries the Wichtel standing on it at 40 px/s", async ({ page }, info) => {
  await factory(page);
  const way = await page.evaluate(() => {
    const { wichtel: w, place } = (window.game.scene.getScene("night") as NightScene).night;
    for (let y = w.y; y < w.y + 512; y += 4)
      for (let x = w.x; x < w.x + 512; x += 4) {
        const along = place.belt(x, y);
        if (along === 0 || place.belt(x + Math.sign(along) * 60, y) !== along) continue; // 1.5 s of belt ahead
        w.x = w.prevX = x;
        w.y = w.prevY = y;
        return Math.sign(along);
      }
    throw new Error("no belt");
  });
  await page.waitForTimeout(300); // the camera eases over to him
  await shot(page, info, "factory");
  const carried = await page.evaluate(async () => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    const [x, clock] = [night.wichtel.x, night.clock];
    for (let k = 0; k < 30; k++) await new Promise((done) => requestAnimationFrame(done));
    return (night.wichtel.x - x) / (night.clock - clock);
  });
  expect(carried * way).toBeCloseTo(40, 0);
});

test("a wind-up squad marches, then stands still while its keys turn", async ({ page }, info) => {
  await factory(page);
  await page.evaluate(
    ([kind, march]) => {
      const { night } = window.game.scene.getScene("night") as NightScene;
      night.cookies.wait = 1e9; // or they are calmed before they stop
      for (let k = 0; k < 4; k++)
        night.horde.spawnAt(night.wichtel.x - 120, night.wichtel.y - 21 + 14 * k, kind, march, 0); // across his path, marching right
    },
    [NUTCRACKER, MARCH] as const,
  );
  const soldiers = () =>
    page.evaluate((kind) => {
      const { horde } = (window.game.scene.getScene("night") as NightScene).night;
      const at = [...horde.kind.keys()].filter((i) => horde.alive[i] && horde.kind[i] === kind);
      return { x: at.map((i) => horde.x[i]), turning: at.map((i) => horde.turning(i)) };
    }, NUTCRACKER);
  await page.waitForFunction((kind) => {
    const { horde } = (window.game.scene.getScene("night") as NightScene).night;
    return horde.alive.some((a, i) => a === 1 && horde.kind[i] === kind && horde.turning(i));
  }, NUTCRACKER);
  const stopped = await soldiers();
  expect(stopped.turning).toEqual([true, true, true, true]);
  await shot(page, info, "factory-squad");
  await page.waitForTimeout(((KEY * 1000) / 2) | 0);
  expect((await soldiers()).x).toEqual(stopped.x); // still while their keys turn
  await page.waitForTimeout(KEY * 1000);
  const marching = await soldiers();
  expect(marching.turning).toEqual([false, false, false, false]);
  expect(marching.x[0]).toBeGreaterThan(stopped.x[0]);
});

test("after the 4th delivery the Clockwork Colonel wakes and passes through telegraph, attack and open", async ({
  page,
}, info) => {
  await factory(page);
  await wake(page);
  await near(page);
  expect(
    await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.general.name),
  ).toBe("Clockwork Colonel");
  const seen: string[] = [];
  const shots = new Set<string>();
  await expect
    .poll(
      async () => {
        const state = await page.evaluate(
          () => (window.game.scene.getScene("night") as NightScene).night.general.state,
        );
        if (seen.at(-1) !== state) seen.push(state);
        if (!shots.has(state) && state !== "asleep") {
          shots.add(state);
          await shot(page, info, `factory-colonel-${state}`);
        }
        return seen.join(" ");
      },
      { timeout: 30_000, intervals: [50] },
    )
    .toContain("telegraph charge open");
});
