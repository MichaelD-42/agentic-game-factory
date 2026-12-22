import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { hutWith, open, shot } from "./steps";
import type { HomeScene } from "./home/scene";
import type { MapScene } from "./home/map";
import type { CardsScene } from "./night/cards";
import type { NightScene } from "./night/scene";
import { CARDS } from "./night/faces";
import type { Upgrade } from "./night/gifts";

const THUMB = 44; // CSS px
const ALL = Object.keys(CARDS) as Upgrade[];

/** Opens the cards with `offer`, past their deaf moment and their turn. */
async function deal(page: Page, offer: Upgrade[]) {
  await page.evaluate((offer) => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.offer = offer;
  }, offer);
  await page.waitForFunction(() => window.game.scene.isActive("cards"));
  await page.waitForTimeout(700);
}

/** Every card text and icon, with the card it is on; the cards themselves, the Banish button's tap target and count. */
const laid = (page: Page) =>
  page.evaluate(() => {
    const scene = window.game.scene.getScene("cards") as CardsScene;
    const { width, height } = scene.scale;
    type Part = Phaser.GameObjects.Image | Phaser.GameObjects.Text | Phaser.GameObjects.Rectangle;
    const { cards } = scene as unknown as { cards: Phaser.GameObjects.Container[] };
    const inside = (b: Phaser.Geom.Rectangle) =>
      b.left >= 0 && b.right <= width && b.top >= 0 && b.bottom <= height;
    const clashes: string[] = [];
    for (const card of cards) {
      const [, , frame, ...parts] = card.list as Part[]; // past its rays and its paper
      const f = frame.getBounds();
      const boxes = parts
        .filter((p) => p.type !== "Text" || (p as Phaser.GameObjects.Text).text)
        .map(
          (p) => [p.type === "Text" ? (p as Phaser.GameObjects.Text).text : "icon", p.getBounds()] as const,
        );
      boxes.forEach(([a, x], i) => {
        if (x.left < f.left || x.right > f.right || x.top < f.top || x.bottom > f.bottom)
          clashes.push(`${a} leaves its card`);
        for (const [b, y] of boxes.slice(i + 1))
          if (x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 1 && y.top < x.bottom - 1)
            clashes.push(`${a} / ${b}`);
      });
    }
    return {
      clashes,
      whole: [
        ...cards.map((c) => (c.list[1] as Part).getBounds()),
        scene.count.getBounds(),
        scene.button.getBounds(),
      ].every(inside),
      thumb: (scene.button.input!.hitArea as Phaser.Geom.Rectangle).height * scene.scale.zoom,
    };
  });

/** Each card's name's size, and whether the card stands in the view's middle. */
const rows = (page: Page) =>
  page.evaluate(() => {
    const { names, scale } = window.game.scene.getScene("cards") as CardsScene;
    return names.map((name) => [name.style.fontSize, name.parentContainer.x === Math.round(scale.width / 2)]);
  });

/** px the map's signs and places have to the view's nearest edge, along a road that scrolls only the chosen one's, and how far down
 * the last sign reaches. */
const road = (page: Page) =>
  page.evaluate(() => {
    const { frames, road, scale, way, chosen } = window.game.scene.getScene("map") as MapScene;
    const across = [...frames, ...road.places].map((o) => o.getBounds());
    const along = way.scroll > 0 ? [frames[chosen].getBounds()] : across;
    const [wide, high] = way.tall ? [across, along] : [along, across];
    return {
      room: Math.min(
        ...wide.flatMap((b) => [b.left, scale.width - b.right]),
        ...high.flatMap((b) => [b.top, scale.height - b.bottom]),
      ),
      last: frames.at(-1)!.getBounds().bottom / scale.height,
    };
  });

/** The map's best times, and whether one leaves the view once its night is brought into it, or lies on a sign, on the Frost line or on another. */
const best = (page: Page) =>
  page.evaluate(() => {
    const map = window.game.scene.getScene("map") as MapScene;
    const { width, height } = map.scale;
    const boxes = map.times.map((o) => o.getBounds());
    const others = [map.frosty, ...map.frames].map((o) => o.getBounds());
    const over = boxes.some((b, i) =>
      [...others, ...boxes.slice(i + 1)].some(
        (o) => b.left < o.right && o.left < b.right && b.top < o.bottom && o.top < b.bottom,
      ),
    );
    const { road, way } = map;
    const outside = map.times.some((time, k) => {
      const lay = road.track.x;
      if (!way.tall) road.track.setX(way.shift(k)); // where the road brings night k into view
      const b = time.getBounds();
      road.track.setX(lay);
      return b.left < 0 || b.right > width || b.bottom > height;
    });
    return { times: map.times.map((o) => o.text.split("\n")[1]), clash: outside || over };
  });

for (const locale of ["en", "de"])
  test.describe(`cards in ${locale}`, () => {
    test.use({ locale });
    test("no card's words, icon and pair touch each other, whatever it offers", async ({ page }, info) => {
      await open(page);
      for (let k = 0; k < ALL.length; k += 4) {
        await deal(page, ALL.slice(k, k + 4));
        expect((await laid(page)).clashes).toEqual([]);
        if (k === 4) await shot(page, info, `cards-${locale}`);
        await page.evaluate(() => {
          (window.game.scene.getScene("night") as NightScene).night.offer = [];
          window.game.scene.getScene("cards").scene.stop();
          window.game.scene.getScene("night").scene.resume();
        });
        await page.waitForFunction(() => !window.game.scene.isActive("cards"));
      }
    });
  });

for (const locale of ["en", "de"])
  for (const [width, height] of [
    [568, 320],
    [844, 390],
  ])
    test.describe(`cards on a ${width}x${height} phone in ${locale}`, () => {
      test.use({ locale, viewport: { width, height }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
      test("lie two by two, every word inside its card", async ({ page }, info) => {
        await open(page);
        for (let k = 0; k < ALL.length; k += 4) {
          await deal(page, ALL.slice(k, k + 4));
          expect(await laid(page)).toMatchObject({ clashes: [], whole: true });
          if (k === 0) await shot(page, info, `phone-cards-${locale}-${width}`);
          await page.evaluate(() => {
            (window.game.scene.getScene("night") as NightScene).night.offer = [];
            window.game.scene.getScene("cards").scene.stop();
            window.game.scene.getScene("night").scene.resume();
          });
          await page.waitForFunction(() => !window.game.scene.isActive("cards"));
        }
      });
    });

for (const [width, height] of [
  [320, 568],
  [375, 667],
  [667, 375],
])
  test.describe(`on a ${width}x${height} phone`, () => {
    test.use({ viewport: { width, height }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });

    test("three and four cards and Banish lie whole in the view, and Banish fits a thumb", async ({
      page,
    }, info) => {
      await open(page);
      await deal(page, ["cane", "hug", "bells", "toy"]);
      expect(await laid(page)).toMatchObject({ whole: true, clashes: [] });
      await shot(page, info, "four");
      await page.evaluate(() => {
        (window.game.scene.getScene("night") as NightScene).night.offer = ["cane", "hug", "bells"];
        window.game.scene.getScene("cards").scene.restart();
      });
      await page.waitForTimeout(700);
      const three = await laid(page);
      expect(three.whole).toBe(true);
      expect(three.thumb).toBeGreaterThanOrEqual(THUMB);
      await shot(page, info, "three");
      const big = await rows(page);
      expect(big.map(([size]) => size)).toEqual(Array(3).fill("16px")); // names twice the size
      expect(big.map(([, middle]) => middle)).toEqual(
        height > width ? [true, true, true] : [false, false, true],
      ); // one above the other, or two and one
    });

    test("the hut's shelf names fit a thumb and cover no card, and the map's signs lie whole in the view", async ({
      page,
    }, info) => {
      await hutWith(page, '{"crumbs":301,"nights":"castle","met":4,"best":[201,222,243,264,285,306,327]}');
      await shot(page, info, "hut");
      const { tall, covered } = await page.evaluate(() => {
        const { shop, scale } = window.game.scene.getScene("home") as HomeScene;
        const [tab] = shop.tabs;
        const area = tab.input!.hitArea as Phaser.Geom.Rectangle;
        const bottom = tab.getBounds().top + area.y + area.height;
        const tops = shop.frames.filter((f) => f.parentContainer.visible).map((f) => f.getBounds().top);
        return { tall: area.height * scale.zoom, covered: tops.some((top) => top < bottom) };
      });
      expect(tall).toBeGreaterThanOrEqual(THUMB - 1);
      expect(covered).toBe(false);
      await page.evaluate(() => {
        window.game.scene.getScene("home").scene.start("map", {});
      });
      await page.waitForFunction(() => window.game.scene.isActive("map"));
      await page.waitForTimeout(400);
      await shot(page, info, "map");
      const { times, clash } = await best(page);
      expect(times).toEqual(["3:21", "3:42", "4:03", "4:24", "4:45", "5:06", "5:27"]);
      expect(clash).toBe(false);
      const ends = await road(page);
      expect(ends.room).toBeGreaterThanOrEqual(0);
      if (height > width) expect(ends.last).toBeGreaterThan(0.8); // the road winds down the whole screen
    });
  });

test.describe("a new player's first night", () => {
  test.use({ viewport: { width: 667, height: 375 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });

  test("waits and says how to walk until a thumb drags, on the right half too", async ({ page }, info) => {
    await open(page);
    const state = () =>
      page.evaluate(() => {
        const { night, controls } = window.game.scene.getScene("night") as NightScene;
        return {
          clock: night.clock,
          x: night.wichtel.x,
          waiting: controls.waiting,
          first: night.chimney.first,
        };
      });
    await page.evaluate(() => {
      window.game.scene.getScene("night").scene.restart({}); // as a new player meets it: `open` walks on at once
    });
    await page.waitForTimeout(1000);
    const before = await state();
    expect(before).toMatchObject({ clock: 0, waiting: true, first: true }); // no more grumps before the first gift
    await shot(page, info, "lesson");
    const thumb = await page.context().newCDPSession(page);
    const at = (x: number) => [{ x, y: 250 }];
    await thumb.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at(500) });
    await thumb.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: at(540) });
    await page.waitForTimeout(500);
    const after = await state();
    await thumb.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    expect(after.waiting).toBe(false);
    expect(after.clock).toBeGreaterThan(0);
    expect(after.x).toBeGreaterThan(before.x + 10);
  });
});

test("an upright phone's hut tells what a card does at twice the size, under its Buy button and inside the screen", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await hutWith(page, '{"crumbs":900,"nights":1,"met":1}');
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await shot(page, info, "hut-tell-320");
  const told = await page.evaluate(() => {
    const { tell, scale } = window.game.scene.getScene("home") as HomeScene;
    const line = tell.line.getBounds();
    const buy = tell.buy.plate.getBounds();
    return {
      big: tell.line.scaleX === 2,
      text: tell.line.text.length > 0,
      inside: line.left >= 0 && line.right <= scale.width && line.bottom <= scale.height,
      under: line.top >= buy.bottom,
    };
  });
  expect(told).toEqual({ big: true, text: true, inside: true, under: true });
});
