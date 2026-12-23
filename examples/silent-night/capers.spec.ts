import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import "../../tests/game";
import { go, hutWith, near, shot, wake } from "./steps";
import type { NightScene } from "./night/scene";

/** A quiet night with all five elves. */
async function five(page: Page) {
  await hutWith(page, '{"crumbs":5,"nights":"castle","met":5}');
  await go(page);
  await page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    n.horde.alive.fill(0);
    n.horde.count = 0;
    n.spawnIn = n.marchIn = n.cookies.wait = 1e9;
    n.joy = -Infinity;
    n.company.wait.fill(1e9);
  });
}
/** How the elves are drawn: px from the Wichtel's feet, and how far they are turned. */
const drawn = (page: Page) =>
  page.evaluate(() => {
    const { troupe, night: n } = window.game.scene.getScene("night") as NightScene;
    return {
      at: troupe.elves.map((elf) => [elf.x - n.wichtel.x, elf.y - n.wichtel.y]),
      turned: troupe.elves.map((elf) => elf.angle !== 0),
      sleds: troupe.capers.sleds.map((sled) => sled.visible),
    };
  });
const ride = (page: Page, kind: number, left: number) =>
  page.evaluate(
    ([k, s]) => {
      const { romp } = (window.game.scene.getScene("night") as NightScene).night;
      romp.kind = k;
      romp.left = s;
    },
    [kind, left],
  );

test("each elf rides a sled of her own behind his", async ({ page }, info) => {
  await five(page);
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(600);
  await page.evaluate(() => {
    (window.game.scene.getScene("night") as NightScene).night.sled.riding = 3.6;
  });
  await page.waitForTimeout(900);
  await shot(page, info, "elves-sleds");
  expect((await drawn(page)).sleds).toEqual([true, true, true, true, true]);
  await expect.poll(async () => (await drawn(page)).sleds.includes(true), { timeout: 10_000 }).toBe(false);
});

test("they ride on the giant, push the snowball and leap after him head over heels", async ({
  page,
}, info) => {
  await five(page);
  await ride(page, 0, 6);
  await page.waitForTimeout(700);
  await shot(page, info, "elves-giant");
  const { at } = await drawn(page);
  expect(at.filter(([, y]) => y < -30)).toHaveLength(4); // the fifth in his mitten
  await ride(page, 1, 6);
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(3000);
  await shot(page, info, "elves-ball");
  for (const [x, y] of (await drawn(page)).at) expect(Math.hypot(x, y)).toBeLessThan(45);
  await ride(page, 2, 1.5);
  await page.waitForTimeout(700);
  await shot(page, info, "elves-jump");
  expect((await drawn(page)).turned).toContain(true);
  await expect.poll(async () => (await drawn(page)).turned.includes(true), { timeout: 10_000 }).toBe(false);
});

test("while he stands each has a habit of her own, and Eetu's bells play a tune", async ({ page }, info) => {
  await five(page);
  const props = () =>
    page.evaluate(() => {
      const { habits } = (window.game.scene.getScene("night") as NightScene).troupe;
      return habits.props.map((prop) => prop.visible);
    });
  expect(await props()).not.toContain(true);
  await expect.poll(props, { timeout: 15_000 }).toEqual([true, true, true, false, true]); // Pipari juggles three
  await page.waitForTimeout(1500);
  await shot(page, info, "elves-habits-1");
  await page.waitForTimeout(2500);
  await shot(page, info, "elves-habits-2");
  expect(await page.evaluate(() => window.sound.played.jingle)).toBeGreaterThan(5);
  await page.keyboard.down("ArrowRight");
  await expect.poll(props).not.toContain(true);
});

test("hearts fly to him who lost a mug, and at a delivery two and two high-five", async ({ page }, info) => {
  await five(page);
  const hearts = () =>
    page.evaluate(
      () =>
        (window.game.scene.getScene("night") as NightScene).troupe.habits.hearts.filter((h) => h.visible)
          .length,
    );
  await page.waitForTimeout(500);
  expect(await hearts()).toBe(0); // none lost yet
  await page.evaluate(() => {
    (window.game.scene.getScene("night") as NightScene).night.cocoa--;
  });
  await page.waitForFunction(
    () =>
      (window.game.scene.getScene("night") as NightScene).troupe.habits.hearts.filter((h) => h.visible)
        .length > 3,
  );
  await shot(page, info, "elves-hearts");
  await page.evaluate(() => {
    (window.game.scene.getScene("night") as NightScene).night.cheer = 0.69;
  });
  await page.waitForTimeout(120);
  await shot(page, info, "elves-five");
  const { at } = await drawn(page);
  expect(Math.abs(at[0][0] - at[1][0])).toBeLessThan(20);
});

test("they hide behind him from a boss who comes, and throw their hats up as he smiles", async ({
  page,
}, info) => {
  await five(page);
  await wake(page);
  await near(page);
  await page.waitForTimeout(2300);
  await shot(page, info, "elves-hide");
  for (const [x] of (await drawn(page)).at) expect(x).toBeLessThan(0); // the boss is on his right
  await page.evaluate(() => {
    const { horde, general } = (window.game.scene.getScene("night") as NightScene).night;
    horde.least = 0;
    horde.hit(general.slot, horde.grump[general.slot]);
  });
  await page.waitForFunction(() =>
    (window.game.scene.getScene("night") as NightScene).troupe.habits.hats.every((hat) => hat.visible),
  );
  await page.waitForTimeout(250);
  await shot(page, info, "elves-hats");
});
