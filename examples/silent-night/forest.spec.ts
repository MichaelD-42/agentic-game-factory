import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import type { HomeScene } from "./home/scene";
import type { NightScene } from "./night/scene";
import type { WonScene } from "./night/won";
import { go, hut, hutWith, near, shot, wake, win } from "./steps";

/** Night 3, the enchanted forest, from a save with nights 1 and 2 won: the map chooses it first. */
async function forest(page: Page) {
  await hutWith(page, '{"crumbs":5,"nights":"forest","met":2}');
  await go(page);
  const place = () =>
    page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.place.ground);
  expect(await place()).toBe("forest");
}

test("the Grumpy Fir wakes, sends his roots up along the line he marked, and wears more with every cookie", async ({
  page,
}, info) => {
  await forest(page);
  await wake(page);
  await near(page);
  const roots = () =>
    page.evaluate(() => {
      const scene = window.game.scene.getScene("night") as NightScene;
      const shown = scene.children.list.map((o) => o as Phaser.GameObjects.Image).filter((o) => o.visible);
      const drawn = (key: string) => shown.filter((o) => o.texture?.key.startsWith(key)).length;
      return { name: scene.night.general.name, marks: drawn("rootmark"), roots: drawn("root-") };
    });
  await expect.poll(roots, { timeout: 15_000, intervals: [50] }).toEqual({
    name: "Grumpy Fir",
    marks: 9,
    roots: 0,
  });
  await expect.poll(async () => (await roots()).roots, { intervals: [50] }).toBeGreaterThan(3);
  await shot(page, info, "roots");
  const hung = await page.evaluate(async () => {
    const { night: n, crowd } = window.game.scene.getScene("night") as NightScene;
    n.cookies.wait = Infinity;
    n.horde.grump[n.general.slot] = n.horde.full[n.general.slot] / 2;
    await new Promise((done) => setTimeout(done, 100));
    return crowd.garland.baubles.filter((o) => o.visible).length;
  });
  expect(hung).toBeGreaterThanOrEqual(6);
});

test("winning the forest brings an owl to the hut for good, whose head a tap turns all the way round", async ({
  page,
}, info) => {
  await forest(page);
  await win(page);
  const lines = await page.evaluate(() => {
    const texts = (o: Phaser.GameObjects.GameObject): string[] =>
      o.type === "Text"
        ? [(o as Phaser.GameObjects.Text).text]
        : ((o as Phaser.GameObjects.Container).list ?? []).flatMap(texts);
    return (window.game.scene.getScene("won") as WonScene).children.list.flatMap(texts);
  });
  expect(lines).toContain("Four gifts, and an owl moves in!");
  await page.reload();
  await hut(page);
  await page.waitForTimeout(800);
  const look = () =>
    page.evaluate(() => {
      const owl = (window.game.scene.getScene("home") as HomeScene).owl!;
      return `${owl.texture.key}${owl.flipX ? " flipped" : ""}`;
    });
  await shot(page, info, "owl");
  const at = await page.evaluate(() => {
    const { owl, scale } = window.game.scene.getScene("home") as HomeScene;
    const { centerX, centerY } = owl!.getBounds();
    const zoom = window.game.canvas.getBoundingClientRect().width / scale.width;
    return [centerX * zoom, centerY * zoom];
  });
  await page.mouse.click(at[0], at[1]);
  const seen = new Set<string>();
  await expect
    .poll(
      async () => seen.add(await look()).size > 0 && [...seen].filter((k) => !k.includes("blink")).sort(),
      {
        intervals: [30],
      },
    )
    .toEqual(["pet-owl-0", "pet-owl-1", "pet-owl-1 flipped", "pet-owl-2"]);
  await hutWith(page, '{"crumbs":5,"nights":"forest","met":2}');
  expect(await page.evaluate(() => (window.game.scene.getScene("home") as HomeScene).owl)).toBeUndefined();
});
