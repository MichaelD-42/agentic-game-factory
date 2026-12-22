import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { go, hutWith, near, shot, wake } from "./steps";
import type { NightScene } from "./night/scene";
import { SNOWBALLER, THROW } from "./night/horde";
import { AFLOAT } from "./night/furnish";
import { looksOf } from "./night/scenery";
import { nth } from "./home/nights";

/** The frozen lake, from a save with every night before it won: the map chooses it first. No grump comes. */
async function lake(page: Page) {
  await hutWith(page, '{"crumbs":5,"nights":"lake","met":2}');
  await go(page);
  expect(await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).played)).toBe(
    nth("lake"),
  );
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.horde.alive.fill(0);
    night.horde.count = 0;
    night.spawnIn = night.marchIn = Infinity;
    night.joy = -Infinity; // level-ups stay out of these rules
  });
}

const REACH = 140; // px of ice, or of snow, checked to his right: his walk and slide, about 90 px, with room to spare

/** Puts the Wichtel on a spot of ice, or of snow, with the same REACH px to its right, the way the test walks him. */
const stand = (page: Page, ice: boolean) =>
  page.evaluate(
    ([ice, reach]) => {
      const { night } = window.game.scene.getScene("night") as NightScene;
      const { wichtel: w, place } = night;
      for (let y = w.y; y < w.y + 512; y += 8)
        for (let x = w.x; x < w.x + 512; x += 8) {
          let all = true;
          for (let d = 0; d <= reach && all; d += 4) all = place.ice(x + d, y) === ice;
          if (!all) continue;
          w.x = w.prevX = x;
          w.y = w.prevY = y;
          return x;
        }
      throw new Error("no such spot");
    },
    [ice, REACH] as const,
  );

/** His speed in px/s over a few frames. */
const speed = (page: Page) =>
  page.evaluate(async () => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    const [x, clock] = [night.wichtel.x, night.clock];
    for (let k = 0; k < 6; k++) await new Promise((done) => requestAnimationFrame(done));
    return Math.abs(night.wichtel.x - x) / (night.clock - clock);
  });

test("on the lake's ice the Wichtel slides on 0.3 s after the keys are released; on its snow he stops", async ({
  page,
}, info) => {
  await lake(page);
  await page.evaluate(() => ((window.game.scene.getScene("night") as NightScene).night.safe = 1e9));
  await shot(page, info, "lake");
  for (const ice of [true, false]) {
    const from = await stand(page, ice);
    await page.keyboard.down("ArrowRight");
    await page.waitForTimeout(1000);
    await page.keyboard.up("ArrowRight");
    await page.waitForTimeout(300);
    if (ice) expect(await speed(page)).toBeGreaterThan(0);
    else expect(await speed(page)).toBe(0);
    const to = await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.wichtel.x);
    expect(to - from).toBeLessThan(REACH - 10); // he walked and slid on the checked stretch, 10 px to spare
  }
});

test("no tree on the lake hangs any of its image over the ice", async ({ page }) => {
  await lake(page);
  const afloat = AFLOAT.flatMap(looksOf); // these lie on the ice: night/scenery.test.ts holds them there
  const [standing, wet] = await page.evaluate((afloat) => {
    const scene = window.game.scene.getScene("night") as NightScene;
    type Trees = { trees: Phaser.GameObjects.Image[]; baseX: number[]; baseY: number[] }; // the forest's private arrays
    const { trees, baseX, baseY } = (scene as unknown as { forest: Trees }).forest;
    const wet: string[] = [];
    trees.forEach(({ width, height, texture }, i) => {
      if (afloat.includes(texture.key.split("~")[0])) return; // whichever frame it moves in
      const [x, y] = [baseX[i], baseY[i]];
      for (let dy = 0; dy < height; dy++)
        for (let dx = 0; dx < width; dx++)
          if (scene.night.place.ice(x - width / 2 + dx, y - height + dy))
            return void wet.push(`${texture.key} at ${x}, ${y}`);
    });
    return [trees.length, wet] as const;
  }, afloat);
  expect(standing).toBeGreaterThan(100); // the lake's snow still holds a wood
  expect(wet).toEqual([]);
});

test("a snowball grump's snowball that lands on the Wichtel costs one mug", async ({ page }, info) => {
  await lake(page);
  const mugs = await page.evaluate(
    ([kind, away]) => {
      const { night } = window.game.scene.getScene("night") as NightScene;
      night.cookies.wait = 1e9; // or he is calmed before he throws
      night.horde.spawnAt(night.wichtel.x + away, night.wichtel.y, kind);
      return night.cocoa;
    },
    [SNOWBALLER, THROW] as const,
  );
  await page.waitForFunction(() =>
    (window.game.scene.getScene("night") as NightScene).night.throwers.lobs.land.some(
      (l) => l > 0 && l < 0.7,
    ),
  );
  await shot(page, info, "lake-snowball");
  await page.waitForFunction(
    (mugs) => (window.game.scene.getScene("night") as NightScene).night.cocoa < mugs,
    mugs,
  );
  expect(await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.cocoa)).toBe(
    mugs - 1,
  );
});

test("after the 4th delivery the Frost Grump wakes and passes through telegraph, attack and open", async ({
  page,
}, info) => {
  await lake(page);
  await wake(page);
  await near(page);
  expect(
    await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.general.name),
  ).toBe("Frost Grump");
  const seen: string[] = [];
  let shotWarning = false;
  await expect
    .poll(
      async () => {
        const state = await page.evaluate(
          () => (window.game.scene.getScene("night") as NightScene).night.general.state,
        );
        if (seen.at(-1) !== state) seen.push(state);
        if (state === "telegraph" && !shotWarning) {
          shotWarning = true;
          await page.waitForTimeout(500); // his snowball held up over the three landing shadows
          await shot(page, info, "lake-frost-grump");
        }
        return seen.join(" ");
      },
      { timeout: 30_000, intervals: [50] },
    )
    .toContain("telegraph charge open");
});
