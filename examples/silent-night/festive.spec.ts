import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { go, hutWith, open, shot } from "./steps";
import type { HomeScene } from "./home/scene";
import { COCOA } from "./night/night";
import type { NightScene } from "./night/scene";

/** No bumps, cards, cookies or grumps: only the looks are left. */
const quiet = (page: Page) =>
  page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    n.safe = 1e-9; // not blinking
    n.cookies.wait = n.spawnIn = n.marchIn = 1e9;
    n.joy = -Infinity;
    n.horde.alive.fill(0);
    n.horde.count = 0;
  });

test("with every mug lost the view's edges close in further, and on the last he nods off and yawns", async ({
  page,
}, info) => {
  await open(page);
  await quiet(page);
  const look = async (cocoa: number) => {
    await page.evaluate((cocoa) => {
      (window.game.scene.getScene("night") as NightScene).night.cocoa = cocoa;
    }, cocoa);
    await page.waitForTimeout(250);
    if (cocoa === 1) await shot(page, info, "drowsy-lids");
    await page.waitForTimeout(1500);
    await shot(page, info, `drowsy-${cocoa}`);
    return page.evaluate(() => {
      const { ring } = (window.game.scene.getScene("night") as NightScene).hud.drowsy;
      return [ring.alpha, ring.displayWidth];
    });
  };
  const full = await look(COCOA);
  const some = await look(3);
  const last = await look(1);
  expect(full[0]).toBeLessThan(0.02);
  expect(some[0]).toBeGreaterThan(0.3);
  expect(last[0]).toBeGreaterThan(some[0]);
  expect(last[1]).toBeLessThan(some[1]);
  await page.waitForFunction(
    () => (window.game.scene.getScene("night") as NightScene).hud.drowsy.lids[0].visible,
    undefined,
    { timeout: 12_000 },
  ); // they droop again by themselves
});

test("standing still he sips cocoa, builds a tiny snowman and nods off until he walks", async ({
  page,
}, info) => {
  await open(page);
  await quiet(page);
  const see = (what: "mug" | "snowman" | "nap") =>
    page.waitForFunction(
      (what) => (window.game.scene.getScene("night") as NightScene).figure.idler[what].visible,
      what,
      { timeout: 25_000 },
    );
  await see("mug");
  await shot(page, info, "idle-cocoa");
  await see("snowman");
  await see("nap");
  await page.waitForTimeout(500);
  await shot(page, info, "idle-nap");
  await page.keyboard.down("ArrowLeft");
  await page.waitForTimeout(300);
  await page.keyboard.up("ArrowLeft");
  const { mug, snowman, nap } = await page.evaluate(() => {
    const { mug, snowman, nap } = (window.game.scene.getScene("night") as NightScene).figure.idler;
    return { mug: mug.visible, snowman: snowman.visible, nap: nap.visible };
  });
  expect({ mug, snowman, nap }).toEqual({ mug: false, snowman: true, nap: false });
});

test("the robin follows him, and hops off before he can reach it", async ({ page }, info) => {
  await open(page);
  await quiet(page);
  const nearest = page.evaluate(
    () =>
      new Promise<[number, number]>((resolve) => {
        const { forest, night: n } = window.game.scene.getScene("night") as NightScene;
        let [least, most, frames] = [Infinity, 0, 0];
        const look = () => {
          const { image } = forest.robin!;
          const d = Math.hypot(image.x - n.wichtel.x, image.y - n.wichtel.y);
          if (frames++ > 60) most = Math.max(most, d);
          least = Math.min(least, d);
          n.wichtel.x += Math.sign(image.x - n.wichtel.x) * 1.5; // he chases it, at his walk
          n.wichtel.y += Math.sign(image.y - n.wichtel.y) * 0.8;
          if (frames < 400) return;
          window.game.events.off("postrender", look);
          resolve([least, most]);
        };
        window.game.events.on("postrender", look);
      }),
  );
  await page.waitForTimeout(2000);
  await shot(page, info, "robin");
  const [least, most] = await nearest;
  expect(least).toBeGreaterThan(16); // a find is fetched within 14 px
  expect(most).toBeLessThan(200);
});

test("the trees he passes light up, and Santa's sleigh crosses the moon", async ({ page }, info) => {
  await open(page);
  await quiet(page);
  await page.waitForFunction(() =>
    (window.game.scene.getScene("night") as NightScene).forest.fairy.bulbs.some((b) => b.visible),
  );
  await page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    n.clock = 49;
    n.finds.step = () => 0; // the clock jumps: no find comes due
  });
  await page.waitForTimeout(400);
  await shot(page, info, "moon-and-trees");
  expect(
    await page.evaluate(() => {
      const { disc, sleigh } = (window.game.scene.getScene("night") as NightScene).sky.moon;
      return disc.visible && sleigh.visible && sleigh.alpha > 0.5;
    }),
  ).toBe(true);
});

for (const [where, at, quirks] of [
  ["on the lake's ice grumps slip", [360, 300], ["slip"]],
  ["on the snow grumps sneeze and get tangled in fairy lights", [10, 10], ["sneeze", "tangle"]],
] as const)
  test(where, async ({ page }, info) => {
    test.setTimeout(60_000);
    await hutWith(page, '{"crumbs":5,"nights":2,"met":2}');
    await go(page);
    await quiet(page);
    await page.evaluate(([x, y]) => {
      const { night: n } = window.game.scene.getScene("night") as NightScene;
      n.safe = 1e9;
      [n.wichtel.x, n.wichtel.y] = [n.wichtel.prevX, n.wichtel.prevY] = [x, y];
      n.company.x.fill(x);
      n.company.y.fill(y);
      for (let k = 0; k < 40; k++) {
        const i = n.horde.spawnAt(
          n.wichtel.x + Math.cos(k) * (40 + 2 * k),
          n.wichtel.y + Math.sin(k) * (30 + 2 * k),
          0,
        );
        n.horde.grump[i] = n.horde.full[i];
      }
    }, at);
    for (const what of quirks) {
      await page.waitForFunction(
        (what) => (window.game.scene.getScene("night") as NightScene).crowd.quirks.seen[what] > 0,
        what,
        { timeout: 45_000 },
      );
      await page.waitForTimeout(250);
      await shot(page, info, `quirk-${what}`);
    }
  });

test("the elves lob snowballs at each other while he stands, and dance at a delivery", async ({
  page,
}, info) => {
  await hutWith(page, '{"crumbs":5,"nights":4,"met":4}');
  await go(page);
  await quiet(page);
  await page.waitForFunction(
    () => (window.game.scene.getScene("night") as NightScene).troupe.ball.visible,
    undefined,
    { timeout: 10_000 },
  );
  await shot(page, info, "elves-snowball");
  const hopped = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        const { night: n, troupe } = window.game.scene.getScene("night") as NightScene;
        n.cheer = 1;
        let most = 0;
        const look = () => {
          most = Math.max(most, n.company.y[0] - troupe.elves[0].y);
          if (n.cheer > 0) return;
          window.game.events.off("postrender", look);
          resolve(most);
        };
        window.game.events.on("postrender", look);
      }),
  );
  expect(hopped).toBeGreaterThan(3);
});

test("the hut has an ornament for each night won and a stocking for each freed elf", async ({
  page,
}, info) => {
  for (const [nights, stockings] of [
    [0, 0],
    [2, 2],
    [5, 4],
  ]) {
    await hutWith(page, `{"crumbs":5,"nights":${nights},"met":4}`);
    await shot(page, info, `hut-${nights}`);
    expect(
      await page.evaluate(() => {
        const { ornaments, stockings } = (window.game.scene.getScene("home") as HomeScene).trimmings;
        return [ornaments.length, stockings.length];
      }),
    ).toEqual([nights, stockings]);
  }
});
