import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import type { HomeScene } from "./home/scene";
import type { NightScene } from "./night/scene";
import type { WonScene } from "./night/won";
import { go, hut, hutWith, near, shot, wake, win } from "./steps";

const BEFORE = '{"crumbs":5,"nights":"mountain","met":4}'; // every night before the mountain won

/** The snowy mountain: the map chooses it first. */
async function mountain(page: Page) {
  await hutWith(page, BEFORE);
  await go(page);
  const place = () =>
    page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.place.ground);
  expect(await place()).toBe("mountain");
}

test("the Grumpy Yeti marks a band down the slope, and an avalanche comes down inside it", async ({
  page,
}, info) => {
  await mountain(page);
  await wake(page);
  await near(page);
  const slope = () =>
    page.evaluate(() => {
      const { night: n, crowd } = window.game.scene.getScene("night") as NightScene;
      const { band, snow } = crowd.slopes;
      return { name: n.general.name, band: band.visible, snow: snow.visible, off: Math.abs(band.x - snow.x) };
    });
  await expect
    .poll(slope, { timeout: 15_000, intervals: [30] })
    .toMatchObject({ name: "Grumpy Yeti", band: true, snow: false });
  await shot(page, info, "band");
  await expect
    .poll(slope, { intervals: [30] })
    .toEqual({ name: "Grumpy Yeti", band: false, snow: true, off: 0 });
  await shot(page, info, "avalanche");
});

test("a hare leans on its snowball, then lets it roll, and it grows on its way", async ({ page }) => {
  await mountain(page);
  const seen = await page.evaluate(async () => {
    const { night: n, crowd, children } = window.game.scene.getScene("night") as NightScene;
    n.safe = 1e9;
    n.spawnIn = n.marchIn = n.cookies.wait = Infinity;
    n.horde.alive.fill(0);
    n.horde.spawnAt(n.wichtel.x + 125, n.wichtel.y, 25);
    const sizes = new Set<string>();
    let pushed = false;
    for (const end = performance.now() + 5000; performance.now() < end && sizes.size < 3;) {
      await new Promise((done) => requestAnimationFrame(done));
      pushed ||= children.list.some(
        (o) =>
          (o as Phaser.GameObjects.Image).visible &&
          (o as Phaser.GameObjects.Image).texture?.key.startsWith("roller-push"),
      );
      for (const ball of crowd.slopes.balls) if (ball.visible) sizes.add(ball.texture.key.split("-")[1]);
    }
    return { pushed, sizes: [...sizes] };
  });
  expect(seen).toEqual({ pushed: true, sizes: ["0", "1", "2"] });
});

test("winning the mountain brings a baby yeti to the hut for good, which rolls over at a tap", async ({
  page,
}, info) => {
  await mountain(page);
  await win(page);
  const lines = await page.evaluate(() => {
    const texts = (o: Phaser.GameObjects.GameObject): string[] =>
      o.type === "Text"
        ? [(o as Phaser.GameObjects.Text).text]
        : ((o as Phaser.GameObjects.Container).list ?? []).flatMap(texts);
    return (window.game.scene.getScene("won") as WonScene).children.list.flatMap(texts);
  });
  expect(lines).toContain("Four gifts, and a baby yeti moves in!");
  await page.reload();
  await hut(page);
  await page.waitForTimeout(800);
  const look = () => page.evaluate(() => (window.game.scene.getScene("home") as HomeScene).yeti!.texture.key);
  await shot(page, info, "yeti");
  const at = await page.evaluate(() => {
    const { yeti, scale } = window.game.scene.getScene("home") as HomeScene;
    const { centerX, centerY } = yeti!.getBounds();
    const zoom = window.game.canvas.getBoundingClientRect().width / scale.width;
    return [centerX * zoom, centerY * zoom];
  });
  await page.mouse.click(at[0], at[1]);
  const seen = new Set<string>();
  await expect
    .poll(async () => [...seen.add(await look())], { intervals: [20] })
    .toEqual(expect.arrayContaining(["pet-yeti-1", "pet-yeti-2", "pet-yeti-3", "pet-yeti-0"]));
  await hutWith(page, BEFORE);
  expect(await page.evaluate(() => (window.game.scene.getScene("home") as HomeScene).yeti)).toBeUndefined();
});
