import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import "../../tests/game";
import { open, shot } from "./steps";
import type { NightScene } from "./night/scene";

/** A quiet night, the first present delivered and the second's gift just picked up, with toy `kind` on his way. */
async function toy(page: Page, kind: number) {
  await open(page);
  await page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    n.horde.alive.fill(0);
    n.spawnIn = n.marchIn = n.cookies.wait = 1e9;
    n.joy = -Infinity;
    n.clock = 90;
    n.chimney.delivered = 1;
  });
  await page.waitForFunction(() => (window.game.scene.getScene("night") as NightScene).night.sled.stands);
  await page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    const { wichtel: w, chimney: c } = n;
    n.sled.x = 1e6; // out of his way
    [w.x, w.y] = [w.prevX, w.prevY] = [c.sleighX, c.sleighY];
  });
  await page.waitForFunction(() => (window.game.scene.getScene("night") as NightScene).night.romp.stands);
  await page.evaluate((k) => ((window.game.scene.getScene("night") as NightScene).night.romp.kind = k), kind);
  await page.waitForTimeout(700); // the camera settles
}

/** He steps onto the toy, grumps standing round the spots `at`, px from him. */
const start = (page: Page, at: readonly (readonly [number, number])[]) =>
  page.evaluate((spots) => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    const { wichtel: w, romp: r, horde } = n;
    [w.x, w.y] = [w.prevX, w.prevY] = [r.x, r.y];
    for (const [dx, dy] of spots) horde.spawnAt(w.x + dx, w.y + dy);
  }, at);
const over = (page: Page) =>
  page.waitForFunction(() => (window.game.scene.getScene("night") as NightScene).night.romp.left === 0);
const state = (page: Page) =>
  page.evaluate(() => {
    const { night: n, figure, crowd } = window.game.scene.getScene("night") as NightScene;
    return {
      tall: figure.sprite.displayHeight,
      sign: crowd.frolic.toy.visible,
      ball: crowd.frolic.ball.visible,
      calmed: n.pacified,
      full: n.cocoa === n.mugs,
      stomps: window.sound.played.stomp,
    };
  });

test("a giant cocoa makes him 2.5 times as big, his steps shake the snow, and he is small again", async ({
  page,
}, info) => {
  await toy(page, 0);
  await shot(page, info, "giant-waits");
  const small = await state(page);
  expect(small.sign).toBe(true);
  await start(page, [
    [70, 0],
    [90, 14],
    [120, -10],
    [-60, 8],
  ]);
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(900);
  await shot(page, info, "giant-walks");
  const giant = await state(page);
  await page.keyboard.up("ArrowRight");
  expect(giant.tall).toBeGreaterThan(2.2 * small.tall);
  expect(giant.stomps).toBeGreaterThanOrEqual(2);
  expect([giant.sign, giant.full]).toEqual([false, true]);
  expect(giant.calmed).toBeGreaterThanOrEqual(2);
  await over(page);
  await page.waitForTimeout(400);
  expect((await state(page)).tall).toBeLessThan(1.2 * small.tall);
});

test("he rolls a snowball bigger and bigger, grumps sticking out of it, until it bursts", async ({
  page,
}, info) => {
  await toy(page, 1);
  await shot(page, info, "ball-waits");
  await start(page, []);
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(500);
  const wide = () =>
    page.evaluate(() => (window.game.scene.getScene("night") as NightScene).crowd.frolic.ball.width);
  const first = await wide();
  await page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    for (let k = 0; k < 9; k++) n.horde.spawnAt(n.wichtel.x + 90 + 28 * k, n.wichtel.y + ((k * 7) % 20) - 10);
  });
  await page.waitForTimeout(3600);
  await shot(page, info, "ball-rolls");
  const rolling = await state(page);
  expect(rolling.ball).toBe(true);
  expect(await wide()).toBeGreaterThan(first + 15);
  expect(
    await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.romp.held),
  ).toBeGreaterThanOrEqual(5);
  await over(page);
  await page.waitForTimeout(150);
  await shot(page, info, "ball-bursts");
  await page.keyboard.up("ArrowRight");
  await page.waitForTimeout(900);
  const { ball, full } = await state(page);
  expect([ball, full]).toEqual([false, true]);
  expect(
    await page.evaluate(() => {
      const { crowd } = window.game.scene.getScene("night") as NightScene;
      const { images } = crowd as unknown as { images: Phaser.GameObjects.Image[] };
      return images.some((i) => i.visible && i.angle !== 0);
    }),
  ).toBe(false); // everyone is upright again
});

test("the present throws him high into the air, and his landing bowls the grumps over", async ({
  page,
}, info) => {
  await toy(page, 2);
  await shot(page, info, "jump-waits");
  await start(page, []);
  await page.waitForTimeout(700);
  const up = await page.evaluate(() => {
    const { night: n, figure } = window.game.scene.getScene("night") as NightScene;
    const { wichtel: w, romp: r, horde } = n;
    const [x, y] = [w.x + Math.cos(r.angle) * 140, w.y + Math.sin(r.angle) * 140];
    for (let k = 0; k < 8; k++) horde.spawnAt(x + Math.cos(k * 0.78) * 45, y + Math.sin(k * 0.78) * 45);
    return w.y - figure.sprite.y;
  });
  await shot(page, info, "jump-flies");
  expect(up).toBeGreaterThan(50);
  await over(page);
  await page.waitForTimeout(150);
  await shot(page, info, "jump-lands");
  expect(
    await page.evaluate(async () => {
      const { figure } = window.game.scene.getScene("night") as NightScene;
      let least = 1;
      for (let k = 0; k < 20; k++) {
        await new Promise((done) => requestAnimationFrame(done));
        least = Math.min(least, figure.sprite.alpha);
      }
      return least;
    }),
  ).toBe(1); // he stands in the middle of it, in full sight
  const { calmed, full, stomps } = await state(page);
  expect(calmed).toBeGreaterThanOrEqual(5);
  expect([full, stomps]).toEqual([true, 1]);
});
