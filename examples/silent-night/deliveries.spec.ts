import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { open, shot } from "./steps";
import type { Hut } from "./night/hut";
import type { NightScene } from "./night/scene";
import { HOLD } from "./night/chimneys";
import { SCATTER, SHOWER } from "./night/shower";

/** The offset from the Wichtel to the lit chimney's sleigh until he carries its gift, then to the chimney. */
const gap = (page: Page) =>
  page.evaluate(() => {
    const { chimney: c, wichtel: w } = (window.game.scene.getScene("night") as NightScene).night;
    return { dx: c.goalX - w.x, dy: c.goalY - w.y, carrying: c.carrying };
  });

/** Holds one arrow key until the Wichtel is within 3 px of the target on that axis, or picks up the gift on the way. */
async function walk(page: Page, axis: "dx" | "dy") {
  const { [axis]: d, carrying } = await gap(page);
  const key = axis === "dx" ? (d > 0 ? "ArrowRight" : "ArrowLeft") : d > 0 ? "ArrowDown" : "ArrowUp";
  await page.keyboard.down(key);
  await page.waitForFunction(
    ([axis, carrying]) => {
      const { chimney: c, wichtel: w } = (window.game.scene.getScene("night") as NightScene).night;
      return c.carrying !== carrying || Math.abs(axis === "dx" ? c.goalX - w.x : c.goalY - w.y) < 3;
    },
    [axis, carrying] as const,
  );
  await page.keyboard.up(key);
}

/** Walks until the Wichtel stands well inside the target: a slow frame can carry him past a stop. */
async function reach(page: Page) {
  for (let tries = 0; tries < 4; tries++) {
    const { dx, dy } = await gap(page);
    if (Math.hypot(dx, 2 * dy) < 5) return;
    await walk(page, "dx");
    await walk(page, "dy");
  }
}

/** Puts the Wichtel 30 px left of where he walks next, so the test walks the last stretch, not two rings. */
const near = (page: Page) =>
  page.evaluate(() => {
    const { chimney: c, wichtel: w } = (window.game.scene.getScene("night") as NightScene).night;
    w.x = w.prevX = c.goalX - 30;
    w.y = w.prevY = c.goalY;
  });

/** Crumbs he has, plus those lying within the shower's reach of the hut. */
const loot = (page: Page) =>
  page.evaluate((scatter) => {
    const {
      crumbs,
      dropped: d,
      chimney: c,
      pull,
    } = (window.game.scene.getScene("night") as NightScene).night;
    let lying = 0;
    for (let i = 0; i < d.alive.length; i++)
      if (d.alive[i] && Math.hypot(d.x[i] - c.x, d.y[i] - c.y) <= scatter * pull) lying++;
    return crumbs + lying;
  }, SCATTER);

test("at 0:15 a chimney and its sleigh light; fetching the gift and standing in the chimney delivers and showers crumbs", async ({
  page,
}, info) => {
  await open(page);
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.safe = 1e9; // bumps stay out of this rule
    night.joy = -Infinity; // so do level-ups
    night.clock = 14.5; // fast-forward to just before the first chimney
  });
  await page.waitForFunction(() => (window.game.scene.getScene("night") as NightScene).night.chimney.lit);
  await near(page);
  await reach(page);
  await page.waitForFunction(
    () => (window.game.scene.getScene("night") as NightScene).night.chimney.carrying,
  );
  await near(page);
  await reach(page);
  await shot(page, info, "ring");
  // Count just before the delivery lands, so crumbs from calmed Humbugs on the walk don't count.
  await page.waitForFunction(
    (hold) => (window.game.scene.getScene("night") as NightScene).night.chimney.held > hold,
    HOLD - 0.3,
  );
  const before = await loot(page);
  await page.waitForFunction(
    () => (window.game.scene.getScene("night") as NightScene).night.chimney.delivered === 1,
  );
  expect(
    await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.chimney.lit),
  ).toBe(false);
  // The shower lands around the hut: what lies within his pull flies to him, the rest lies there.
  await expect.poll(() => loot(page), { timeout: 1500 }).toBeGreaterThanOrEqual(before + SHOWER);
});

/** The textures of everything shown on the night whose key starts with `prefix`. */
const shown = (page: Page, prefix: string) =>
  page.evaluate(
    (prefix) =>
      window.game.scene
        .getScene("night")
        .children.list.map((o) => o as Phaser.GameObjects.Image)
        .filter((o) => o.visible && o.texture?.key.startsWith(prefix))
        .map((o) => o.texture.key),
    prefix,
  );

/** Puts the Wichtel `dx` px from where he walks next. */
const beside = (page: Page, dx: number) =>
  page.evaluate((dx) => {
    const { chimney: c, wichtel: w } = (window.game.scene.getScene("night") as NightScene).night;
    w.x = w.prevX = c.goalX + dx;
    w.y = w.prevY = c.goalY;
  }, dx);

test("a badge at the edge shows the present, then the house; in view, a marker bobs over each", async ({
  page,
}, info) => {
  await open(page);
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.safe = 1e9;
    night.joy = -Infinity;
    night.clock = 14.9;
  });
  for (const goal of ["gift", "house"]) {
    await expect.poll(() => shown(page, "badge")).toEqual([`badge-${goal}`]);
    expect(await shown(page, "marker")).toEqual([]);
    await page.waitForTimeout(300); // the camera settles
    await shot(page, info, `way-${goal}-badge`);
    await beside(page, 60);
    await expect.poll(() => shown(page, "marker")).toEqual(["marker"]);
    expect(await shown(page, "badge")).toEqual([]);
    await page.waitForTimeout(600);
    await shot(page, info, `way-${goal}-marker`);
    await page.evaluate(() => {
      const { chimney: c, wichtel: w } = (window.game.scene.getScene("night") as NightScene).night;
      c.carrying = true;
      w.x = w.prevX = c.x - 420; // outside a 640 px view, even level with it
    });
  }
});

test("a house delivered to is decorated, and stays so as the next ones light", async ({ page }, info) => {
  await open(page);
  expect(await shown(page, "hut-decked")).toEqual([]);
  for (let houses = 1; houses <= 2; houses++) {
    await page.evaluate(() => {
      const { night: n } = window.game.scene.getScene("night") as NightScene;
      n.safe = 1e9;
      n.joy = -Infinity;
      n.clock = Math.max(n.clock, 80); // the next one lights at once
    });
    await page.waitForFunction(() => (window.game.scene.getScene("night") as NightScene).night.chimney.lit);
    await page.evaluate((hold) => {
      const { chimney: c, wichtel: w } = (window.game.scene.getScene("night") as NightScene).night;
      c.carrying = true;
      c.held = hold;
      w.x = w.prevX = c.x;
      w.y = w.prevY = c.y;
    }, HOLD - 0.1);
    await expect.poll(async () => (await shown(page, "hut-decked")).length).toBe(houses);
  }
  await page.evaluate(() => {
    const { chimney: c, wichtel: w, romp } = (window.game.scene.getScene("night") as NightScene).night;
    romp.left = 0; // the toy on the way there, which may have thrown him on
    w.x = w.prevX = c.doneX[1] + 50; // beside it, so the picture shows the house
  });
  await page.waitForTimeout(700);
  const waving = await page.evaluate(
    () =>
      (
        window.game.scene.getScene("night") as unknown as { hut: { folk: Phaser.GameObjects.Image[] } }
      ).hut.folk.filter((child) => child.visible).length,
  );
  expect(waving).toBeGreaterThan(0); // who lives there comes out
  await shot(page, info, "house-decked");
});

test("the present waits as big as he is beside the sleigh, and once fetched he carries it", async ({
  page,
}, info) => {
  await open(page);
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.safe = 1e9;
    night.joy = -Infinity;
    night.clock = 14.9;
  });
  await page.waitForFunction(() => (window.game.scene.getScene("night") as NightScene).night.chimney.lit);
  const look = () =>
    page.evaluate(() => {
      const scene = window.game.scene.getScene("night") as NightScene;
      const { hut, figure } = scene as unknown as {
        hut: Hut;
        figure: { sprite: Phaser.GameObjects.Image; gift: Phaser.GameObjects.Image };
      };
      const { present } = hut.wreck;
      return {
        waits: present.visible,
        size: present.width / figure.sprite.width,
        carried: figure.gift.visible,
      };
    });
  await beside(page, 40);
  await page.waitForTimeout(700);
  await shot(page, info, "present-waits");
  const before = await look();
  expect(before).toMatchObject({ waits: true, carried: false });
  expect(before.size).toBeGreaterThanOrEqual(0.9);
  await beside(page, 0);
  await expect.poll(look).toMatchObject({ waits: false, carried: true });
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(300);
  await shot(page, info, "present-carried");
  await page.keyboard.up("ArrowRight");
});
