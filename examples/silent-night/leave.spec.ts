import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import type { MenuScene } from "./home/menu";
import type { NightScene } from "./night/scene";
import { go, hutWith, open, shot, stashed } from "./steps";

const labels = (page: Page) => page.evaluate(() => (window.game.scene.getScene("menu") as MenuScene).labels);
/** Escape opens the menu; waits past the moment it ignores keys. */
async function menu(page: Page) {
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => window.game.scene.isActive("menu"));
  await page.waitForTimeout(400);
}

test("Home to the hut ends the night from its cards too, and the hut keeps its crumbs", async ({
  page,
}, info) => {
  await hutWith(page, '{"crumbs":5,"nights":2,"met":2}');
  await go(page);
  await page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    n.safe = 1e9;
    n.spawnIn = n.marchIn = 1e9;
    n.crumbs = 40;
    n.joy = 1e3; // the level-up cards open over it
  });
  await page.waitForFunction(() => window.game.scene.isActive("cards"));
  await page.waitForTimeout(600);
  await menu(page);
  expect(await labels(page)).toEqual(["Continue", "Home to the hut", "Choose game"]);
  await shot(page, info, "home");
  const crumbs = await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.crumbs);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => window.game.scene.isActive("home"));
  await page.waitForTimeout(800);
  expect(
    await page.evaluate(() => window.game.scene.getScenes(true).map((scene) => scene.scene.key)),
  ).toEqual(["home"]);
  expect(await stashed(page)).toMatchObject({ crumbs: 5 + crumbs, won: 0b11 });
  await menu(page); // in the hut there is no night to leave
  expect(await labels(page)).toEqual(["Continue", "Choose game"]);
});

for (const [width, height] of [
  [320, 568],
  [568, 320],
])
  test.describe(`at ${width}x${height}`, () => {
    test.use({ viewport: { width, height }, locale: "de-DE", hasTouch: true });
    test("a night's three entries lie on the screen, with their words inside", async ({ page }, info) => {
      await open(page);
      await page.evaluate(() => {
        const { controls } = window.game.scene.getScene("night") as NightScene;
        controls.waiting = true; // his first night's hint shows under the menu
      });
      await page.waitForTimeout(100);
      await menu(page);
      await shot(page, info, "paused");
      const entries = await page.evaluate(() => {
        const { frames, scale, names } = window.game.scene.getScene("menu") as MenuScene;
        return frames.map((frame, i) => {
          const { top, bottom, width } = frame.getBounds();
          return top >= 0 && bottom <= scale.height && names[i].getBounds().width < width - 8;
        });
      });
      expect(entries).toEqual([true, true, true]);
      const head = await page.evaluate(() => {
        const { plate, frames, language, scale } = window.game.scene.getScene("menu") as MenuScene;
        const { lesson } = (window.game.scene.getScene("night") as NightScene).controls;
        const lines = plate.parentContainer.list.slice(1, 4) as Phaser.GameObjects.Text[];
        const [behind, hint] = [plate.getBounds(), lesson!.getBounds()];
        return {
          sizes: lines.map(({ style }) => String(style.fontSize)),
          clear:
            behind.top >= language.getBounds().bottom &&
            behind.bottom <= frames[0].getBounds().top &&
            behind.left >= 0 &&
            behind.right <= scale.width,
          covers: lines.every((line) => {
            const words = line.getBounds();
            const meets = words.top < hint.bottom && words.bottom > hint.top;
            return !line.text || !meets || (behind.left <= hint.left && behind.right >= hint.right);
          }),
        };
      });
      expect(head).toMatchObject({ clear: true, covers: true });
      expect(head.sizes).toEqual(Array(3).fill(height > width ? "16px" : "8px"));
    });
  });
