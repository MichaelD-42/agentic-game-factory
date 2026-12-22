import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { hutWith, shot, shown } from "./steps";
import type { HomeScene } from "./home/scene";
import { PERKS, SHOP, type Perk } from "./home/perks";

const KEYS = Object.keys(PERKS) as Perk[]; // the shop's cards, in order

/** What can be tapped in the hut: the middle of a card, the Buy button or the Start button, in page px. */
async function tap(page: Page, what: "buy" | "start" | number) {
  const [x, y] = await page.evaluate((what) => {
    const home = window.game.scene.getScene("home") as HomeScene;
    const box =
      what === "buy" ? home.tell.buy.plate : what === "start" ? home.start.plate : home.shop.frames[what];
    const { left, top } = window.game.scale.canvas.getBoundingClientRect();
    const { zoom } = window.game.scale;
    const b = box.getBounds();
    return [left + b.centerX * zoom, top + b.centerY * zoom];
  }, what);
  await page.mouse.click(x, y);
}

const line = (page: Page) =>
  page.evaluate(() => (window.game.scene.getScene("home") as HomeScene).tell.line.text.replace(/\n/g, " "));

/** Everything written or pressable under and over the yard lies in the view, the description clear of the button. */
const fits = (page: Page) =>
  page.evaluate(() => {
    const { tell, start, scale, count, bubble } = window.game.scene.getScene("home") as HomeScene;
    const [text, buy, go] = [tell.line.getBounds(), tell.buy.plate.getBounds(), start.plate.getBounds()];
    const plate = (bubble!.list[0] as Phaser.GameObjects.Rectangle).getBounds();
    const label = start.text.getBounds();
    const inside = (b: Phaser.Geom.Rectangle) =>
      b.left >= 0 && b.right <= scale.width && b.top >= 0 && b.bottom <= scale.height;
    return (
      inside(text) &&
      inside(buy) &&
      inside(go) &&
      (text.right <= buy.left || text.top >= buy.bottom) && // an upright phone's twice-size line sits under the button
      count.getBounds().bottom <= go.top &&
      (go.right <= plate.left || go.bottom <= plate.top) &&
      label.left > go.left &&
      label.right < go.right
    );
  });

for (const [width, height] of [
  [1280, 720],
  [390, 844],
  [1920, 1080], // the design's own 480x270 view: the least room under the cards
  [844, 390],
  [1194, 834], // an iPad Pro 11, sideways
])
  test.describe(`at ${width}x${height}`, () => {
    test.use({ viewport: { width, height } });

    test("a tap on a card says what it does and buys nothing, the Buy button buys it, Start starts", async ({
      page,
    }, info) => {
      await hutWith(page, '{"crumbs":250,"nights":"factory","met":4}');
      for (const k of ["cocoa", "magnet", "boots", "cards", "banish"] as const) {
        await tap(page, KEYS.indexOf(k));
        expect(await line(page)).toBe(SHOP[k][2]);
        expect(await fits(page), k).toBe(true);
      }
      expect(await shown(page)).toBe(250);
      await tap(page, "buy"); // the 420 crumb Banish: too dear
      expect(await shown(page)).toBe(250);
      await tap(page, KEYS.indexOf("cocoa"));
      await shot(page, info, `shop-${width}x${height}`);
      await tap(page, "buy");
      expect(await shown(page)).toBe(250 - PERKS.cocoa[0]);
      for (let i = 0; i < KEYS.indexOf("baubles"); i++) await page.keyboard.press("ArrowRight"); // past the last perk
      await shot(page, info, `workshop-${width}x${height}`);
      expect(await fits(page)).toBe(true);
      await tap(page, "start");
      await page.waitForFunction(() => window.game.scene.isActive("map"));
    });
  });
