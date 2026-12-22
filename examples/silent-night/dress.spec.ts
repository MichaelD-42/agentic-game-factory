import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { nth } from "./home/nights";
import type { HomeScene } from "./home/scene";
import type { WardrobeScene } from "./home/wardrobe";
import type { NightScene } from "./night/scene";
import { go, hutWith, shot, stashed } from "./steps";

const wardrobe = async (page: Page, save: string) => {
  await hutWith(page, save);
  await page.keyboard.press("o");
  await page.waitForFunction(() => window.game.scene.isActive("wardrobe"));
  await page.waitForTimeout(300);
};
/** A tap on the wardrobe's button of that name. */
const tap = async (page: Page, label: string) => {
  const at = await page.evaluate((label) => {
    const { choices, scale } = window.game.scene.getScene("wardrobe") as WardrobeScene;
    const { plate } = choices.find((choice) => choice.label === label)!;
    const zoom = window.game.canvas.getBoundingClientRect().width / scale.width;
    return { x: plate.x * zoom, y: plate.y * zoom, wide: plate.width * zoom, tall: plate.height * zoom };
  }, label);
  await page.mouse.click(at.x, at.y);
  await page.waitForTimeout(150);
  return at;
};

test("what he wears and throws is chosen in the wardrobe, kept, and seen in the night", async ({
  page,
}, info) => {
  await wardrobe(page, '{"crumbs":5,"nights":1,"met":1}');
  await page.keyboard.press("Enter"); // his outfit is chosen first
  await page.keyboard.press("Enter");
  await tap(page, "Outfit");
  await tap(page, "Cookie");
  await page.keyboard.press("Enter"); // the tap chose it
  await shot(page, info, "antlers-heart");
  expect(await stashed(page)).toMatchObject({ wear: 3, cookie: 2, crumbs: 5 });
  await tap(page, "To the hut");
  await page.waitForFunction(() => window.game.scene.isActive("home"));
  await go(page);
  await page.keyboard.down("ArrowRight");
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const scene = window.game.scene.getScene("night") as NightScene;
          const { wear, sprite } = scene.figure as unknown as {
            sprite: Phaser.GameObjects.Image;
            wear: { image: Phaser.GameObjects.Image };
          };
          const { x, y, texture } = wear.image;
          const flying = scene.children.list.some(
            (o) => (o as Phaser.GameObjects.Image).texture?.key === "cookie-2" && (o as Phaser.GameObjects.Image).visible, // prettier-ignore
          );
          return [texture.key, x - sprite.x, y - sprite.y, flying];
        }),
      { intervals: [30], timeout: 15_000 },
    )
    .toEqual(["wear-antlers-side", 0, 0, true]);
  await shot(page, info, "thrown");
  await page.keyboard.up("ArrowRight");
});

test("the snowman puts on what was found and nothing else, and he stands in the night and waves", async ({
  page,
}, info) => {
  await wardrobe(page, '{"crumbs":5,"nights":1,"met":1,"parts":2}'); // the crown alone
  await tap(page, "Hat");
  expect((await stashed(page)).snowman).toEqual([2, 0, 0, 0]);
  await tap(page, "Nose");
  expect((await stashed(page)).snowman).toEqual([2, 0, 0, 0]);
  await shot(page, info, "crown");
  await page.keyboard.press("o");
  await page.waitForFunction(() => window.game.scene.isActive("home"));
  await page.waitForTimeout(800);
  await go(page);
  const arms = () =>
    page.evaluate(() => {
      const { layers } = (window.game.scene.getScene("night") as NightScene).forest.mine.figure;
      return layers.every((layer) => layer.visible) && [layers[4].texture.key, layers[1].texture.key];
    });
  for (const key of ["mine-arms-0~1", "mine-arms-0"])
    await expect.poll(arms, { intervals: [40] }).toEqual(["mine-hat-2", key]);
  await shot(page, info, "waves");
});

test("a snowman's part under the snow shows only its sparkle; walked onto, it is told and kept at once", async ({
  page,
}, info) => {
  await hutWith(page, '{"crumbs":5,"nights":1,"met":1,"parts":65527}'); // all but the pirate's hat
  await go(page);
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const scene = window.game.scene.getScene("night") as NightScene;
          const { part } = scene.treats.find;
          if (part < 0) scene.scene.restart({}); // about every other night hides none
          return part;
        }),
      { intervals: [400] },
    )
    .toBe(3);
  await page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    n.safe = 1e9;
    n.joy = -Infinity;
    n.spawnIn = n.marchIn = 1e9;
    n.treasure.sought = false;
    n.clock = 51;
    n.chimney.delivered = 3; // no house for a while
  });
  const state = () =>
    page.evaluate(() => {
      const { treats, night } = window.game.scene.getScene("night") as NightScene;
      const { image, news } = treats.find;
      return { lies: night.part.lies, shows: image.visible, told: news.text.visible };
    });
  await expect.poll(state).toEqual({ lies: true, shows: false, told: false });
  await page.evaluate(() => {
    const { wichtel: w, part } = (window.game.scene.getScene("night") as NightScene).night;
    w.x = w.prevX = part.x - 40;
    w.y = w.prevY = part.y;
  });
  await page.waitForTimeout(900);
  await shot(page, info, "sparkles");
  await page.keyboard.down("ArrowRight");
  await expect.poll(state).toEqual({ lies: false, shows: true, told: true });
  await page.keyboard.up("ArrowRight");
  await page.waitForTimeout(500);
  await shot(page, info, "told");
  expect(await stashed(page)).toMatchObject({ parts: 0xffff, snowman: [4, 0, 0, 0] });
});

test("the music box plays the carols of the nights won, one a tap, then closes", async ({ page }, info) => {
  await hutWith(page, '{"crumbs":5,"nights":2,"met":2}');
  const plays = async () => {
    await page.keyboard.press("k");
    await page.waitForTimeout(60);
    return page.evaluate(() => [
      window.sound.mood,
      window.sound.night,
      (window.game.scene.getScene("home") as HomeScene).tell.line.text,
    ]);
  };
  expect(await plays()).toEqual(["box", nth("woods"), "The music box plays:\nSilent Night"]);
  await shot(page, info, "plays");
  expect(await plays()).toEqual(["box", nth("village"), "The music box plays:\nDeck the Halls"]);
  expect((await plays())[0]).toBe("home");
});

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [568, 320],
])
  for (const locale of ["en-GB", "de-DE"])
    test.describe(`at ${width}x${height} in ${locale}`, () => {
      test.use({ viewport: { width, height }, locale, hasTouch: true });
      test("the wardrobe's buttons and words fit, and a thumb hits them", async ({ page }, info) => {
        await wardrobe(page, '{"crumbs":5,"nights":1,"met":1,"parts":65535,"snowman":[3,0,1,4]}');
        await shot(page, info, "wardrobe");
        const found = await page.evaluate(() => {
          const scene = window.game.scene.getScene("wardrobe") as WardrobeScene;
          const view = scene.cameras.main.worldView;
          const zoom = window.game.canvas.getBoundingClientRect().width / scene.scale.width;
          const inside = (q: Phaser.Geom.Rectangle) =>
            q.left >= 0 && q.top >= 0 && q.right <= view.width && q.bottom <= view.height;
          const boxes = scene.choices.map(({ plate }) => plate.getBounds());
          return {
            thumbs: boxes.every((q) => Math.min(q.width, q.height) * zoom >= 43.5),
            fits: [...boxes, scene.line.getBounds(), ...scene.snowman.layers.map((o) => o.getBounds())].every(inside), // prettier-ignore
            words: scene.choices.every(({ plate, word }) => word.width <= plate.width - 6),
            clear: scene.choices.every(({ plate }) => !meet(plate.getBounds(), scene.line.getBounds())),
          };
          function meet(a: Phaser.Geom.Rectangle, b: Phaser.Geom.Rectangle) {
            return a.x < b.right && b.x < a.right && a.y < b.bottom && b.y < a.bottom;
          }
        });
        expect(found).toEqual({ thumbs: true, fits: true, words: true, clear: true });
      });
    });
