import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { hutWith, shot } from "./steps";
import { planted } from "./planted";
import type { HomeScene } from "./home/scene";
import type { MapScene } from "./home/map";
import type { MenuScene } from "./home/menu";
import { COCOA } from "./night/night";
import type { NightScene } from "./night/scene";

// An iPad Pro 11 in Chrome, by touch alone: no key and no mouse. Safari itself needs a real iPad.

/** Taps where a scene's object, found by `find`, is drawn. */
async function tap(page: Page, find: () => Phaser.Geom.Rectangle) {
  const b = await page.evaluate(find);
  const [x, y] = await page.evaluate(
    ([x, y]) => {
      const { left, top } = window.game.canvas.getBoundingClientRect();
      const { zoom } = window.game.scale;
      return [left + x * zoom, top + y * zoom];
    },
    [b.x + b.width / 2, b.y + b.height / 2],
  );
  await page.touchscreen.tap(x, y);
}

const active = (page: Page, scene: string) =>
  page.waitForFunction((scene) => window.game?.scene.isActive(scene), scene);

/** A thumb dragged on the left half walks him right, and lifted stops him. */
async function steers(page: Page, width: number, height: number) {
  const x = () => page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.wichtel.x);
  const from = await x();
  const thumb = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", at: number) =>
    thumb.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x: at, y: height * 0.7 }],
    });
  await touch("touchStart", width * 0.2);
  await touch("touchMove", width * 0.3);
  await page.waitForTimeout(400);
  await touch("touchEnd", 0);
  await page.waitForTimeout(100);
  const to = await x();
  expect(to).toBeGreaterThan(from + 10);
  await page.waitForTimeout(200);
  expect(await x()).toBe(to);
}

const SIZES = [
  [1194, 834],
  [834, 1194],
];

for (const [width, height] of SIZES)
  test.describe(`on an iPad, ${width}x${height}`, () => {
    test.use({ viewport: { width, height }, hasTouch: true, deviceScaleFactor: 2 });

    test("taps lead from the menu through the story into the night, a thumb steers him, and a tap takes a card and pauses", async ({
      page,
    }, info) => {
      await page.goto("/examples/silent-night/");
      await active(page, "menu");
      await page.waitForTimeout(600); // the menu ignores taps for a moment
      await tap(page, () => (window.game.scene.getScene("menu") as MenuScene).frames[0].getBounds());
      await tap(page, () => (window.game.scene.getScene("menu") as MenuScene).frames[1].getBounds()); // Merry
      await active(page, "intro");
      await expect
        .poll(
          async () => {
            await page.touchscreen.tap(width / 2, height / 2); // the story's next beat
            return page.evaluate(() => window.game.scene.isActive("night"));
          },
          { intervals: [300], timeout: 15_000 },
        )
        .toBe(true);
      await steers(page, width, height);
      await page.evaluate(() => {
        const { night: n } = window.game.scene.getScene("night") as NightScene;
        n.safe = 1e9;
        n.offer.push("count", "power", "quick");
      });
      await active(page, "cards");
      await page.waitForTimeout(400); // the cards ignore input for a moment
      await shot(page, info, `ipad-cards-${width}`);
      await tap(page, () => {
        const cards = window.game.scene.getScene("cards").children.list.filter((o) => o.type === "Container");
        return (cards[1] as Phaser.GameObjects.Container).getBounds();
      });
      await page.waitForFunction(() => !window.game.scene.isActive("cards"));
      expect(
        await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.tiers.power),
      ).toBe(1);
      await tap(page, () => (window.game.scene.getScene("night") as NightScene).pauser.icon.getBounds());
      await active(page, "menu");
      await shot(page, info, `ipad-menu-${width}`);
    });
  });

for (const [width, height] of SIZES)
  test.describe(`on an iPad, ${width}x${height}`, () => {
    test.use({ viewport: { width, height }, hasTouch: true, deviceScaleFactor: 2 });

    test("in the hut a tap reads a card, Buy buys it, and Start and the map lead into the next night", async ({
      page,
    }, info) => {
      await hutWith(page, '{"crumbs":250,"nights":1,"met":1}');
      const crumbs = () =>
        page.evaluate(() => (window.game.scene.getScene("home") as HomeScene).stash.crumbs);
      await page.waitForTimeout(800);
      await tap(page, () => (window.game.scene.getScene("home") as HomeScene).shop.frames[0].getBounds());
      await shot(page, info, `ipad-hut-${width}`);
      expect(await crumbs()).toBe(250);
      await tap(page, () => (window.game.scene.getScene("home") as HomeScene).tell.buy.plate.getBounds());
      expect(await crumbs()).toBe(40);
      await tap(page, () => (window.game.scene.getScene("home") as HomeScene).start.plate.getBounds());
      await active(page, "map");
      await page.waitForTimeout(800);
      await shot(page, info, `ipad-map-${width}`);
      await tap(page, () => (window.game.scene.getScene("map") as MapScene).frames[1].getBounds());
      await active(page, "night");
      expect(await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.cocoa)).toBe(
        COCOA + 1,
      );
    });
  });

test.describe("on a screen without a mouse", () => {
  test.use({ viewport: { width: 1194, height: 834 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });

  test("the pause icon opens the menu in the hut and on the map, Continue goes back, and no hint names a key", async ({
    page,
  }, info) => {
    const words = (scene: string) =>
      page.evaluate((scene) => {
        const said: string[] = [];
        const read = (o: Phaser.GameObjects.GameObject) => {
          if (o.type === "Container") (o as Phaser.GameObjects.Container).list.forEach(read);
          if (o.type === "Text") said.push((o as Phaser.GameObjects.Text).text);
        };
        window.game.scene.getScene(scene).children.list.forEach(read);
        return said.filter((text) => /^[A-Z]: |Enter|\bkey\b|^F or/.test(text));
      }, scene);
    const pause = async (scene: "home" | "map") => {
      await page.waitForTimeout(800);
      expect(await words(scene)).toEqual([]);
      await shot(page, info, `touch-${scene}`);
      if (scene === "home")
        await tap(page, () => (window.game.scene.getScene("home") as HomeScene).pauser.icon.getBounds());
      else await tap(page, () => (window.game.scene.getScene("map") as MapScene).pauser.icon.getBounds());
      await active(page, "menu");
      await page.waitForTimeout(600);
      expect(await words("menu")).toEqual([]);
      await tap(page, () => (window.game.scene.getScene("menu") as MenuScene).frames[0].getBounds());
      await active(page, scene);
    };
    await page.goto("/examples/silent-night/");
    await page.evaluate(
      (save) => localStorage.setItem("silent-night", save),
      planted('{"crumbs":250,"nights":"all","met":5}'),
    );
    await page.reload();
    await active(page, "menu");
    await page.waitForTimeout(600);
    expect(await words("menu")).toEqual([]);
    await shot(page, info, "touch-menu");
    await tap(page, () => (window.game.scene.getScene("menu") as MenuScene).frames[0].getBounds());
    await active(page, "home");
    await pause("home");
    await tap(page, () => (window.game.scene.getScene("home") as HomeScene).start.plate.getBounds());
    await active(page, "map");
    await pause("map");
  });
});
