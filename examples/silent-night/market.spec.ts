import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import type { HomeScene } from "./home/scene";
import type { NightScene } from "./night/scene";
import type { WonScene } from "./night/won";
import { go, hut, hutWith, near, shot, wake, win } from "./steps";

/** Night 5, the Christmas market, from a save with every night before it won: the map chooses it first. */
async function market(page: Page) {
  await hutWith(page, '{"crumbs":5,"nights":"market","met":3}');
  await go(page);
  const place = () =>
    page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.place.ground);
  expect(await place()).toBe("market");
}

test("the Grumpy Carousel wakes, marks every way but its gap, and sends a horse along each", async ({
  page,
}, info) => {
  await market(page);
  await wake(page);
  await near(page);
  const ride = () =>
    page.evaluate(() => {
      const { night: n, crowd, children } = window.game.scene.getScene("night") as NightScene;
      const horses = children.list.filter(
        (o) =>
          (o as Phaser.GameObjects.Image).texture?.key === "woodhorse" &&
          (o as Phaser.GameObjects.Image).visible,
      );
      const { x, y } = n.horde;
      const ways = crowd.merry.dots
        .filter((o) => o.visible)
        .map(
          (o) =>
            Math.round((Math.atan2(o.y - y[n.general.slot], o.x - x[n.general.slot]) * 6) / Math.PI + 12) %
            12,
        );
      return { name: n.general.name, ways: new Set(ways).size, horses: horses.length };
    });
  await expect
    .poll(ride, { timeout: 15_000, intervals: [50] })
    .toEqual({ name: "Grumpy Carousel", ways: 9, horses: 0 });
  await expect.poll(async () => (await ride()).horses, { intervals: [50] }).toBeGreaterThanOrEqual(9);
  await shot(page, info, "horses");
  expect((await ride()).ways).toBe(0);
});

test("a toffee apple wobbles over its red line, rolls along it and comes back to where it stood", async ({
  page,
}) => {
  await market(page);
  const seen = await page.evaluate(async () => {
    const { night: n, children } = window.game.scene.getScene("night") as NightScene;
    n.safe = 1e9;
    n.spawnIn = n.marchIn = n.cookies.wait = Infinity;
    n.horde.alive.fill(0);
    const i = n.horde.spawnAt(n.wichtel.x + 100, n.wichtel.y, 23);
    const looks = new Set<string>();
    let [far, dots] = [0, 0];
    const from = n.horde.x[i];
    for (const end = performance.now() + 6000; performance.now() < end;) {
      await new Promise((done) => requestAnimationFrame(done));
      const shown = children.list.map((o) => o as Phaser.GameObjects.Image).filter((o) => o.visible);
      for (const o of shown) if (o.texture?.key.startsWith("apple-")) looks.add(o.texture.key.split("-")[1]);
      if (n.horde.act[i] > 0.2 && n.horde.act[i] < 0.7)
        dots = shown.filter((o) => o.texture?.key === "aim").length;
      far = Math.max(far, Math.abs(n.horde.x[i] - from));
      if (far > 100 && Math.abs(n.horde.x[i] - from) < 3) break;
    }
    return { looks: [...looks].sort(), dots, far, back: Math.abs(n.horde.x[i] - from) };
  });
  expect(seen.looks).toEqual(expect.arrayContaining(["roll", "wobble"]));
  expect(seen.dots).toBe(8);
  expect(seen.far).toBeGreaterThan(180);
  expect(seen.back).toBeLessThan(6);
});

test("winning the market brings a wooden horse to the hut for good, which rocks at a tap", async ({
  page,
}, info) => {
  await market(page);
  await win(page);
  const lines = await page.evaluate(() => {
    const texts = (o: Phaser.GameObjects.GameObject): string[] =>
      o.type === "Text"
        ? [(o as Phaser.GameObjects.Text).text]
        : ((o as Phaser.GameObjects.Container).list ?? []).flatMap(texts);
    return (window.game.scene.getScene("won") as WonScene).children.list.flatMap(texts);
  });
  expect(lines).toContain("Four gifts, and a wooden horse moves in!");
  await page.reload();
  await hut(page);
  await page.waitForTimeout(800);
  const look = () =>
    page.evaluate(() => {
      return (window.game.scene.getScene("home") as HomeScene).horse!.texture.key;
    });
  await shot(page, info, "horse");
  const at = await page.evaluate(() => {
    const { horse, scale } = window.game.scene.getScene("home") as HomeScene;
    const { centerX, centerY } = horse!.getBounds();
    const zoom = window.game.canvas.getBoundingClientRect().width / scale.width;
    return [centerX * zoom, centerY * zoom];
  });
  await page.mouse.click(at[0], at[1]);
  const seen = new Set<string>();
  await expect
    .poll(async () => [...seen.add(await look())].sort(), { intervals: [30] })
    .toEqual(["pet-horse-0", "pet-horse-1", "pet-horse-2"]);
  await hutWith(page, '{"crumbs":5,"nights":"market","met":3}');
  expect(await page.evaluate(() => (window.game.scene.getScene("home") as HomeScene).horse)).toBeUndefined();
});
