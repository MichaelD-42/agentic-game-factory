import { expect, test } from "@playwright/test";
import "../../tests/game";
import { hutWith, open, wake, win, shot } from "./steps";
import type { NightScene } from "./night/scene";
import type { CardsScene } from "./night/cards";
import type { WonScene } from "./night/won";
import type { Upgrade } from "./night/gifts";

test("a boss comes in on a band with his picture while the night holds still, then the band is gone", async ({
  page,
}) => {
  await open(page);
  await wake(page);
  const look = () =>
    page.evaluate(() => {
      const scene = window.game.scene.getScene("night") as NightScene;
      const all = scene.children.list.flatMap((o) =>
        "list" in o ? (o.list as typeof scene.children.list) : [o],
      );
      const picture = all.some(
        (o) => "texture" in o && (o.texture as { key: string }).key === "Grumpy General",
      );
      return { picture, clock: scene.night.clock };
    });
  const first = await look();
  expect(first.picture).toBe(true);
  await page.waitForTimeout(400);
  expect(await look()).toEqual(first);
  await expect.poll(async () => (await look()).picture).toBe(false);
  await expect.poll(async () => (await look()).clock).toBeGreaterThan(first.clock);
});

test("the cards turn over to their faces, and only an evolution has rays behind it", async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    n.offer = ["blizzard", "hug"] satisfies Upgrade[];
  });
  await page.waitForFunction(() => window.game.scene.isActive("cards"));
  const cards = () =>
    page.evaluate(() => {
      const { names, rays } = window.game.scene.getScene("cards") as CardsScene;
      return names.map((name, k) => ({
        rays: rays[k].visible,
        wide: name.parentContainer.scaleX,
        top: name.parentContainer.list.length,
      }));
    });
  const [evolution, gift] = await cards();
  expect([evolution.rays, gift.rays]).toEqual([true, false]);
  expect(evolution.top).toBeGreaterThan(0);
  await expect.poll(async () => (await cards())[0].top).toBe(evolution.top - 3); // the back is gone
  await expect.poll(async () => (await cards()).map(({ wide }) => wide)).toEqual([1, 1]);
});

test("the win counts the night's crumbs up while the Wichtel and the freed elf dance", async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    (window.game.scene.getScene("night") as NightScene).night.crumbs = 321;
  });
  await win(page);
  const won = () =>
    page.evaluate(() => {
      const { dancers, tally } = window.game.scene.getScene("won") as WonScene;
      return { dancers: dancers.map(({ texture }) => texture.key), crumbs: Number(tally.text) };
    });
  await expect.poll(async () => (await won()).crumbs).toBeGreaterThanOrEqual(321);
  expect((await won()).dancers.map((key) => key.split("-")[0])).toEqual(["wichtel", "aino"]); // their arms go up and down
});

for (const [width, height] of [
  [960, 540],
  [320, 568],
])
  test.describe(`at ${width}x${height}`, () => {
    test.use({ viewport: { width, height }, locale: "de-DE" });
    test("the win says how long the night took, and that it beat the fastest one before", async ({
      page,
    }, info) => {
      for (const [best, says] of [
        [290, "Neuer Rekord: 3:24!"],
        [200, "Zeit 3:24"],
      ] as const) {
        await hutWith(page, `{"crumbs":5,"nights":1,"met":1,"best":[${best}]}`);
        await page.evaluate(() => window.game.scene.getScene("home").scene.start("night", { played: 0 }));
        await page.waitForFunction(() => window.game.scene.isActive("night"));
        await page.evaluate(() => {
          (window.game.scene.getScene("night") as NightScene).night.clock = 204;
        });
        await win(page);
        await page.waitForTimeout(1200);
        await shot(page, info, `won-${best}`);
        const { text, clear } = await page.evaluate(() => {
          const { clock, tally, scale } = window.game.scene.getScene("won") as WonScene;
          const [a, b] = [clock.getBounds(), tally.getBounds()];
          return { text: clock.text, clear: a.top >= b.bottom && a.left >= 0 && a.right <= scale.width };
        });
        expect({ text, clear }).toEqual({ text: says, clear: true });
      }
    });
  });
