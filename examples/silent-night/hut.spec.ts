import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { go, hut, hutWith, open, shot, shown, sleepWith } from "./steps";
import type { HomeScene } from "./home/scene";
import { ELVES } from "./home/elves";
import { COCOA } from "./night/night";
import type { NightScene } from "./night/scene";

const cocoa = (page: Page) =>
  page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.cocoa);

test("the hut keeps a night's crumbs across a reload, and its door starts a fresh night", async ({
  page,
}) => {
  await open(page);
  expect(await sleepWith(page, 7)).toBe(7);
  await page.reload(); // the crumbs are saved
  await hut(page);
  expect(await shown(page)).toBe(7);
  await go(page);
  expect(await cocoa(page)).toBe(COCOA);
  expect(await sleepWith(page, 3)).toBe(10);
  await go(page);
  expect(await cocoa(page)).toBe(COCOA);
});

test("crumbs kept buy warmer cocoa in the hut, and the next night starts with an extra mug", async ({
  page,
}) => {
  await hutWith(page, '{"crumbs":250}');
  await page.keyboard.press("ArrowDown"); // from the door to the first card, warmer cocoa
  await page.keyboard.press("Enter");
  expect(await shown(page)).toBe(40);
  await page.reload(); // the buy is saved
  await hut(page);
  expect(await shown(page)).toBe(40);
  await go(page);
  expect(await cocoa(page)).toBe(COCOA + 1);
});

test("a mouse resting on a card does not stop Enter from starting the night", async ({ page }) => {
  await hutWith(page, '{"crumbs":12}'); // too few to buy anything
  const [x, y] = await page.evaluate(() => {
    const { scale } = window.game;
    const { left, top } = scale.canvas.getBoundingClientRect();
    const px = (art: number) => art * scale.zoom;
    return [left + px(scale.width / 2 - 40), top + px(scale.height / 4 + 140)]; // the magnet's card
  });
  await page.mouse.move(x, y);
  await page.mouse.move(x + 4, y);
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => window.game.scene.isActive("map"), undefined, { timeout: 3000 });
  await page.keyboard.press("Enter"); // and on the map, the night it chose
  await page.waitForFunction(() => window.game.scene.isActive("night"), undefined, { timeout: 3000 });
});

type Card = { x: number; scale: number; flash: number; crumbs: [number, number][] };

/** Chooses the first card, cocoa, and presses Enter on it; resolves with it, frame by frame for 700 ms. */
async function pressFirstCard(page: Page) {
  const seen = page.evaluate(
    () =>
      new Promise<Card[]>((resolve) => {
        const home = window.game.scene.getScene("home") as HomeScene;
        const seen: Card[] = [];
        const since = performance.now();
        const look = () => {
          const [card] = home.shop.cards;
          seen.push({
            x: card.x,
            scale: card.scale,
            flash: home.shop.flashes[0].alpha,
            crumbs: home.shop.spent.filter((c) => c.visible).map((c) => [c.x, c.y]),
          });
          if (performance.now() - since < 700) return;
          window.game.events.off("postrender", look);
          resolve(seen);
        };
        window.game.events.on("postrender", look);
      }),
  );
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  return seen;
}

test("a buy pops its card, flashes it candle yellow and sends crumbs from the counter to it", async ({
  page,
}, info) => {
  await hutWith(page, '{"crumbs":250}');
  const [restX, countY] = await page.evaluate(() => {
    const home = window.game.scene.getScene("home") as HomeScene;
    return [home.shop.cards[0].x, home.count.y + home.count.height / 2];
  });
  const seen = pressFirstCard(page);
  await page.waitForTimeout(120);
  await shot(page, info, "buy-pop");
  const frames = await seen;
  expect(await shown(page)).toBe(40);
  expect(Math.max(...frames.map((f) => f.scale))).toBeGreaterThan(1.05); // popped
  expect(frames.at(-1)?.scale).toBe(1); // and back
  expect(Math.max(...frames.map((f) => f.flash))).toBeGreaterThan(0.5);
  expect(frames.at(-1)?.flash).toBe(0);
  const flying = frames.flatMap((f) => f.crumbs);
  expect(Math.abs((flying[0]?.[1] ?? Infinity) - countY)).toBeLessThan(8); // from the counter
  expect(Math.max(...flying.map(([, y]) => y))).toBeGreaterThan(countY + 60); // down to the card
  expect(frames.at(-1)?.crumbs).toEqual([]);
  expect(frames.every((f) => f.x === restX)).toBe(true); // a buy does not shake
});

test("a refused buy shakes its card, with no pop, flash or crumbs", async ({ page }, info) => {
  await hutWith(page, '{"crumbs":12}');
  const restX = await page.evaluate(() => (window.game.scene.getScene("home") as HomeScene).shop.cards[0].x);
  const seen = pressFirstCard(page);
  await page.waitForTimeout(60);
  await shot(page, info, "refuse-shake");
  const frames = await seen;
  expect(await shown(page)).toBe(12);
  expect(Math.max(...frames.map((f) => Math.abs(f.x - restX)))).toBeGreaterThanOrEqual(2);
  expect(frames.at(-1)?.x).toBe(restX);
  expect(frames.every((f) => f.scale === 1 && f.flash === 0 && f.crumbs.length === 0)).toBe(true);
});

const owned = (page: Page) =>
  page.evaluate(() => {
    const scene = window.game.scene.getScene("night") as NightScene;
    return {
      owned: scene.owned.perks,
      ring: scene.owned.ring.radius,
      shown: scene.owned.ring.visible,
      pull: scene.night.pull,
    };
  });

test("the night after a buy shows the owned perks once, with a pull ring for the magnet", async ({
  page,
}, info) => {
  await hutWith(page, '{"crumbs":140,"perks":{"boots":1}}');
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowRight"); // the magnet
  await page.keyboard.press("Enter");
  expect(await shown(page)).toBe(0);
  await page.keyboard.press("ArrowUp"); // back to the door
  await go(page);
  await page.waitForTimeout(600);
  await shot(page, info, "owned-perks");
  const first = await owned(page);
  expect(first.owned).toEqual(["magnet", "boots"]);
  expect(first.shown).toBe(true);
  expect(first.ring).toBe(first.pull);
  await page.waitForFunction(
    () => !(window.game.scene.getScene("night") as NightScene).owned.ring.visible,
    undefined,
    { timeout: 5000 },
  ); // once, then gone
  await sleepWith(page, 1);
  await go(page); // nothing bought this time
  const next = await owned(page);
  expect(next.owned).toEqual([]);
  expect(next.shown).toBe(false);
});

/** Aino's bubble: its lines, and whether it lies whole inside the page. */
/** The newest elf's bubble: its lines, whether it lies whole inside the screen, and whether its plate keeps clear of the
 * perk cards and of every elf in the yard. */
const bubble = (page: Page) =>
  page.evaluate(
    (sprites) => {
      const home = window.game.scene.getScene("home") as HomeScene;
      const { left, top } = window.game.scale.canvas.getBoundingClientRect();
      const { zoom } = window.game.scale;
      const { bubble, says } = home;
      if (!bubble || !says) throw new Error("no bubble in the hut");
      const b = bubble.getBounds();
      const [x0, y0, x1, y1] = [
        left + b.left * zoom,
        top + b.top * zoom,
        left + b.right * zoom,
        top + b.bottom * zoom,
      ];
      const plate = (bubble.list[0] as Phaser.GameObjects.Rectangle).getBounds();
      const meets = (o: Phaser.GameObjects.Components.GetBounds) => {
        const r = o.getBounds();
        return r.right > plate.left && r.left < plate.right && r.bottom > plate.top && r.top < plate.bottom;
      };
      const cards = (home as unknown as { frames: Phaser.GameObjects.Rectangle[] }).frames.slice(0, -1); // the door's is last
      const elves = home.children.list
        .flatMap((o) => (o.type === "Container" ? (o as Phaser.GameObjects.Container).list : [o]))
        .filter((o) => o.type === "Image" && sprites.includes((o as Phaser.GameObjects.Image).texture.key))
        .map((o) => o as Phaser.GameObjects.Image);
      return {
        text: says.text,
        whole: x0 >= 0 && y0 >= 0 && x1 <= innerWidth && y1 <= innerHeight,
        clear: elves.length > 0 && !cards.some(meets) && !elves.some(meets),
      };
    },
    ELVES.map((elf) => elf.sprite),
  );

// Lying down the view is 844 art px wide; upright 390, where her old lines lost 35 px off the left edge.
for (const [width, height] of [
  [844, 390],
  [390, 844],
  [320, 568],
]) {
  test.describe(`on a ${width}x${height} phone`, () => {
    test.use({ viewport: { width, height } });

    test("Aino speaks in a bubble inside the screen, and says she moved in on the first visit only", async ({
      page,
    }, info) => {
      await hutWith(page, '{"crumbs":0,"nights":1}');
      await shot(page, info, `aino-bubble-${width}x${height}`);
      const first = await bubble(page);
      expect(first.text).toContain("Aino moved in!");
      expect(first.whole).toBe(true);
      expect(first.clear).toBe(true);
      await page.reload();
      await hut(page);
      const again = await bubble(page);
      expect(again.text).not.toContain("moved in");
      expect(again.text).toContain("Eetu");
      expect(again.whole).toBe(true);
    });

    test("Eetu, the newest elf after night 2, speaks in a bubble inside the screen, clear of the cards and the elves", async ({
      page,
    }, info) => {
      await hutWith(page, '{"crumbs":0,"nights":2,"met":2}');
      await shot(page, info, `eetu-bubble-${width}x${height}`);
      const said = await bubble(page);
      expect(said.text).toContain("Lumi");
      expect(said.whole).toBe(true);
      expect(said.clear).toBe(true);
    });

    test("Lumi, the newest elf after the lake, speaks in a bubble inside the screen, clear of the cards and the elves", async ({
      page,
    }, info) => {
      await hutWith(page, '{"crumbs":0,"nights":"bakery","met":3}');
      await shot(page, info, `lumi-bubble-${width}x${height}`);
      const said = await bubble(page);
      expect(said.text).toContain("Pipari");
      expect(said.whole).toBe(true);
      expect(said.clear).toBe(true);
    });

    test("Pipari, the newest elf after the bakery, speaks in a bubble inside the screen, clear of the cards and the elves", async ({
      page,
    }, info) => {
      await hutWith(page, '{"crumbs":0,"nights":"factory","met":4}');
      await shot(page, info, `pipari-bubble-${width}x${height}`);
      const said = await bubble(page);
      expect(said.text).toContain("Tähti");
      expect(said.whole).toBe(true);
      expect(said.clear).toBe(true);
    });

    test("Tähti, the newest elf after the factory, speaks in a bubble inside the screen, clear of the cards and the elves", async ({
      page,
    }, info) => {
      await hutWith(page, '{"crumbs":0,"nights":"castle","met":5}');
      await shot(page, info, `tahti-bubble-${width}x${height}`);
      const said = await bubble(page);
      expect(said.text).toContain("Santa");
      expect(said.whole).toBe(true);
      expect(said.clear).toBe(true);
    });
  });
}
