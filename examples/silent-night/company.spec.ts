import { expect, test } from "@playwright/test";
import "../../tests/game";
import { go, hutWith, open, shot } from "./steps";
import type { NightScene } from "./night/scene";

test("no elf comes along on a first night", async ({ page }) => {
  await open(page);
  expect(
    await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).troupe.elves.length),
  ).toBe(0);
});

test("the freed elves walk behind the Wichtel, and each helps him her own way", async ({ page }, info) => {
  await hutWith(page, '{"crumbs":5,"nights":"castle","met":5}');
  await go(page);
  await page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    n.horde.alive.fill(0);
    n.horde.count = 0;
    n.spawnIn = n.marchIn = n.cookies.wait = Infinity;
    n.joy = -Infinity;
    n.company.wait.fill(0);
  });
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(1500);
  await shot(page, info, "elves-walking");
  await page.keyboard.up("ArrowRight");
  const placed = await page.evaluate(() => {
    const { night: n, troupe } = window.game.scene.getScene("night") as NightScene;
    return troupe.elves.map((elf, k) => elf.visible && Math.abs(elf.x - n.company.x[k]) < 3);
  });
  expect(placed).toEqual([true, true, true, true, true]);
  await page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    const { x, y } = n.wichtel;
    for (const [dx, dy] of [
      [60, 0],
      [50, 30],
      [50, -30],
    ])
      n.horde.spawnAt(x + dx, y + dy);
    n.dropped.drop(x - 120, y - 40);
    n.cocoa--;
  });
  await page.waitForTimeout(150);
  await shot(page, info, "elves-bells");
  const helped = () =>
    page.evaluate(() => [...(window.game.scene.getScene("night") as NightScene).night.company.helped]);
  await expect.poll(async () => (await helped())[2], { timeout: 10000 }).toBe(1); // a grump reaches him, and Lumi's shield takes it
  await shot(page, info, "elves-shield");
  await expect.poll(helped).toEqual([1, 1, 1, 1, 1]);
  const { cocoa, mugs } = await page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    return { cocoa: n.cocoa, mugs: n.mugs };
  });
  expect(cocoa).toBe(mugs); // Tähti's mug back, and none lost to the bump
  expect(
    await page.evaluate(() => [
      window.sound.played.hush,
      window.sound.played.shield,
      window.sound.played.cocoa,
    ]),
  ).toEqual([1, 1, 1]);
});
