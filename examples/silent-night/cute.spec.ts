import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { go, hutWith, open, shot } from "./steps";
import type { NightScene } from "./night/scene";
import { nth } from "./home/nights";

/** An empty night in which nobody comes, the Wichtel at (x, y). */
const calm = (page: Page, x: number, y: number) =>
  page.evaluate(
    ([x, y]) => {
      const { night: n } = window.game.scene.getScene("night") as NightScene;
      n.safe = 1e9;
      n.horde.alive.fill(0);
      n.horde.count = 0;
      n.spawnIn = n.marchIn = Infinity;
      n.wichtel.x = n.wichtel.prevX = x;
      n.wichtel.y = n.wichtel.prevY = y;
    },
    [x, y],
  );

/** Walks him over the ground until `kind`'s prop is in view, a little off the middle, and says where he stands. */
const find = (page: Page, kind: string) =>
  page.evaluate(async (kind) => {
    const scene = window.game.scene.getScene("night") as NightScene;
    const { wichtel: w } = scene.night;
    for (let y = 200; y < 1500; y += 180)
      for (let x = 200; x < 1500; x += 300) {
        [w.x, w.y] = [w.prevX, w.prevY] = [x, y];
        for (let k = 0; k < 4; k++) await new Promise((done) => requestAnimationFrame(done));
        const found = scene.children.list.find((o) => {
          const { visible, texture, x: px, y: py } = o as Phaser.GameObjects.Image;
          return visible && texture?.key.startsWith(`${kind}-`) && Math.hypot(px - x, py - y) < 110;
        }) as Phaser.GameObjects.Image | undefined;
        if (found) return [found.x, found.y];
      }
    throw new Error(`no ${kind} found`);
  }, kind);

const stand = (page: Page, x: number, y: number) =>
  page.evaluate(
    ([x, y]) => {
      const { wichtel: w } = (window.game.scene.getScene("night") as NightScene).night;
      [w.x, w.y] = [w.prevX, w.prevY] = [x, y];
    },
    [x, y],
  );

for (const [nights, kind, young] of [
  [0, "hare", "leveret"],
  [nth("lake"), "penguin", "chick"],
] as const)
  test(`three little ones follow a ${kind}`, async ({ page }, info) => {
    if (nights === 0) await open(page);
    else {
      await hutWith(page, `{"crumbs":5,"nights":${nights},"met":${nights}}`);
      await go(page);
    }
    await calm(page, 200, 200);
    const row = await page.evaluate(async (kind) => {
      const scene = window.game.scene.getScene("night") as NightScene;
      const { wichtel: w } = scene.night;
      for (let y = 200; y < 1500; y += 180)
        for (let x = 200; x < 1500; x += 300) {
          [w.x, w.y] = [w.prevX, w.prevY] = [x, y];
          for (let k = 0; k < 4; k++) await new Promise((done) => requestAnimationFrame(done));
          const mother = scene.forest.families.mothers.find(
            ({ image }) =>
              image.visible &&
              image.texture.key.startsWith(kind) &&
              Math.hypot(image.x - x, image.y - y) < 130,
          );
          if (!mother) continue;
          await new Promise((done) => setTimeout(done, 700));
          const { image, young } = mother;
          return young.map((c) => ({
            key: c.texture.key,
            shown: c.visible,
            off: Math.hypot(c.x - image.x, c.y - image.y),
          }));
        }
      return [];
    }, kind);
    await shot(page, info, `family-${kind}`);
    expect(row.map(({ key }) => key)).toEqual([young, young, young]);
    for (const { shown, off } of row) {
      expect(shown).toBe(true);
      expect(off).toBeLessThan(70);
    }
  });

test("a fox chases his tail, and a snowman lifts his hat as the Wichtel passes", async ({ page }, info) => {
  await open(page);
  await calm(page, 200, 200);
  const [fx, fy] = await find(page, "fox");
  await stand(page, fx + 40, fy + 10);
  await page.waitForFunction(() =>
    (window.game.scene.getScene("night") as NightScene).children.list.some((o) =>
      (o as Phaser.GameObjects.Image).texture?.key.match(/^fox-\d~1$/),
    ),
  );
  await shot(page, info, "fox");
  const [sx, sy] = await find(page, "snowman");
  const tipped = () =>
    page.evaluate(
      ([sx, sy]) =>
        (window.game.scene.getScene("night") as NightScene).children.list.some((o) => {
          const { x, y, texture } = o as Phaser.GameObjects.Image;
          return x === sx && y === sy && /^snowman-?\d?~1$/.test(texture?.key ?? "");
        }),
      [sx, sy],
    );
  await stand(page, sx + 100, sy);
  await page.waitForTimeout(200);
  expect(await tipped()).toBe(false);
  await stand(page, sx + 34, sy + 6);
  await page.waitForTimeout(200);
  expect(await tipped()).toBe(true);
  await shot(page, info, "snowman-hat");
});

test("a grump he calms close by comes for a hug, and still waddles off", async ({ page }, info) => {
  await open(page);
  await calm(page, 10, 10);
  const i = await page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    const i = n.horde.spawnAt(n.wichtel.x + 45, n.wichtel.y + 10, 0);
    n.horde.hit(i, 1e6);
    return i;
  });
  await page.waitForFunction(
    () => (window.game.scene.getScene("night") as NightScene).crowd.hugs.given === 1,
  );
  await page.waitForTimeout(550);
  await shot(page, info, "hug");
  const off = await page.evaluate((i) => {
    const { crowd, night: n } = window.game.scene.getScene("night") as NightScene;
    const { x, y } = (crowd as unknown as { images: Phaser.GameObjects.Image[] }).images[i];
    return Math.hypot(x - n.wichtel.x, y - n.wichtel.y);
  }, i);
  expect(off).toBeLessThan(16);
  await page.waitForFunction(
    (i) => !(window.game.scene.getScene("night") as NightScene).night.horde.alive[i],
    i,
  );
});

test("grumps yawn, hug a teddy, taste a snowflake and bump into each other", async ({ page }, info) => {
  test.setTimeout(60_000);
  await open(page);
  await calm(page, 10, 10);
  const seen = await page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    for (let k = 0; k < 9; k++) {
      const i = n.horde.spawnAt(
        n.wichtel.x - 100 + (k % 5) * 46,
        n.wichtel.y - 40 + Math.floor(k / 5) * 80,
        0,
      );
      n.horde.grump[i] = n.horde.full[i];
    }
    return true;
  });
  expect(seen).toBe(true);
  for (const what of ["yawn", "teddy", "taste"] as const) {
    // the act is drawn at random: this one is asked for
    await page.evaluate((what) => {
      const { quirks } = (window.game.scene.getScene("night") as NightScene).crowd;
      Object.assign(quirks, { quirk: what, slot: 0, t: 0 });
    }, what);
    await page.waitForTimeout(700);
    await shot(page, info, `quirk-${what}`);
    expect(
      await page.evaluate(
        () =>
          (
            (window.game.scene.getScene("night") as NightScene).crowd.quirks as unknown as {
              prop: Phaser.GameObjects.Image;
            }
          ).prop.visible,
      ),
    ).toBe(true);
  }
  await page.evaluate(() => {
    const { crowd, night: n } = window.game.scene.getScene("night") as NightScene;
    const { x, y } = n.horde;
    for (let i = 1; i < 9; i += 2) [x[i], y[i]] = [x[i - 1] + 12, y[i - 1]]; // side by side
    n.horde.grump.fill(1e6); // or he calms them before they bump
    Object.assign(crowd.quirks, { turn: 2, t: 99 }); // this one over, the bump's turn next
  });
  await page.waitForFunction(
    () => (window.game.scene.getScene("night") as NightScene).crowd.quirks.seen.bonk > 0,
    undefined,
    { timeout: 30_000 },
  );
  await page.waitForTimeout(200);
  await shot(page, info, "quirk-bonk");
});

test("where he napped a snow angel stays", async ({ page }, info) => {
  test.setTimeout(60_000);
  await open(page);
  await calm(page, 10, 10);
  await page.waitForFunction(
    () => (window.game.scene.getScene("night") as NightScene).figure.idler.napped,
    undefined,
    { timeout: 40_000 },
  );
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(700);
  await page.keyboard.up("ArrowRight");
  await shot(page, info, "angel");
  const angel = await page.evaluate(() => {
    const { figure, night: n } = window.game.scene.getScene("night") as NightScene;
    return { shown: figure.idler.angel.visible, off: n.wichtel.x - figure.idler.angel.x };
  });
  expect(angel.shown).toBe(true);
  expect(angel.off).toBeGreaterThan(15);
});
