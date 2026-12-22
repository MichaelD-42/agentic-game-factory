import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { go, hutWith, near, shot, wake } from "./steps";
import type { NightScene } from "./night/scene";
import { BISCUIT, GINGER } from "./night/horde";

/** The Christmas bakery, from a save with every night before it won: the map chooses it first. No grump comes. */
async function bakery(page: Page) {
  await hutWith(page, '{"crumbs":5,"nights":"bakery","met":3}');
  await go(page);
  expect(
    await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.place.ground),
  ).toBe("bakery");
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.horde.alive.fill(0);
    night.horde.count = 0;
    night.spawnIn = night.marchIn = night.cookies.wait = Infinity;
    night.joy = -Infinity; // level-ups stay out of these rules
    night.safe = 1e9;
  });
}

test("a calmed gingerbread man breaks into three little ones, each drawn", async ({ page }, info) => {
  await bakery(page);
  await page.evaluate((kind) => {
    const { horde, wichtel } = (window.game.scene.getScene("night") as NightScene).night;
    horde.spawnAt(wichtel.x + 70, wichtel.y, kind);
  }, GINGER);
  await page.waitForTimeout(200);
  await shot(page, info, "ginger");
  await page.evaluate((kind) => {
    const { horde } = (window.game.scene.getScene("night") as NightScene).night;
    horde.hit(
      [...horde.kind.keys()].find((i) => horde.grumpy(i) && horde.kind[i] === kind)!,
      1000,
    );
  }, GINGER);
  await page.waitForTimeout(150);
  const seen = await page.evaluate((kind) => {
    const scene = window.game.scene.getScene("night") as NightScene;
    const { horde } = scene.night;
    const drawn = scene.children.list.filter(
      (o) =>
        (o as Phaser.GameObjects.Image).visible &&
        (o as Phaser.GameObjects.Image).texture?.key.startsWith("biscuit-"),
    );
    return [
      [...horde.kind.keys()].filter((i) => horde.grumpy(i) && horde.kind[i] === kind).length,
      drawn.length,
    ];
  }, BISCUIT);
  await shot(page, info, "biscuits");
  expect(seen).toEqual([3, 3]);
});

test("after the 4th delivery the Grumpy Baker wakes, throws his dough and leaves it on the floor", async ({
  page,
}, info) => {
  await bakery(page);
  await wake(page);
  await near(page);
  const seen: string[] = [];
  await expect
    .poll(
      async () => {
        const now = await page.evaluate(() => {
          const { general } = (window.game.scene.getScene("night") as NightScene).night;
          return { name: general.name, state: general.state, dough: general.dough?.left.some((s) => s > 0) };
        });
        expect(now.name).toBe("Grumpy Baker");
        if (seen.at(-1) !== now.state) {
          seen.push(now.state);
          await shot(page, info, `baker-${now.state}`);
        }
        return `${seen.join(" ")} ${now.dough}`;
      },
      { timeout: 30_000, intervals: [50] },
    )
    .toMatch(/telegraph charge open.* true$/);
});

test("winning the bakery frees Elf Pipari, whose rolling pin joins the pool and rolls out to flatten a grump", async ({
  page,
}, info) => {
  await hutWith(page, '{"crumbs":5,"nights":"factory","met":4}');
  await go(page);
  await page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    n.horde.alive.fill(0);
    n.horde.count = 0;
    n.spawnIn = n.marchIn = n.cookies.wait = Infinity;
    n.joy = -Infinity;
    n.horde.tough = 50;
    n.tiers.pin = 1;
    n.horde.spawnAt(n.wichtel.x + 70, n.wichtel.y);
  });
  expect(await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.pool)).toContain(
    "pin",
  );
  await page.waitForFunction(() =>
    (window.game.scene.getScene("night") as NightScene).night.pin.flat.some((s) => s > 0),
  );
  await shot(page, info, "flat");
});
