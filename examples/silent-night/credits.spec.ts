import { expect, test } from "@playwright/test";
import "../../tests/game";
import { hut } from "./steps";
import type { CreditsScene } from "./home/credits";

test("the hut opens the credits, their link shows the licences, and a key goes back", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("silent-night", '{"crumbs":1,"places":{}}')); // a save, so the menu continues to the hut
  await page.goto("/examples/silent-night/");
  await hut(page);
  await page.waitForTimeout(800); // the hut ignores input for a moment
  await page.keyboard.press("c");
  await page.waitForFunction(() => window.game.scene.isActive("credits"));
  await page.waitForTimeout(800); // so do the credits
  const at = await page.evaluate(() => {
    const { centerX: x, centerY: y } = (
      window.game.scene.getScene("credits") as CreditsScene
    ).link.getBounds();
    const box = window.game.canvas.getBoundingClientRect();
    return { x: box.left + x * window.game.scale.zoom, y: box.top + y * window.game.scale.zoom };
  });
  const opened = page.waitForEvent("popup");
  await page.mouse.click(at.x, at.y);
  await expect((await opened).locator("body")).toContainText("Phaser Studio");
  expect(await page.evaluate(() => window.game.scene.isActive("credits"))).toBe(true);
  await page.keyboard.press("Space");
  await page.waitForFunction(() => window.game.scene.isActive("home"));
});

for (const [width, height] of [
  [960, 540],
  [390, 844],
  [320, 568],
])
  for (const locale of ["en-US", "de-DE"])
    test.describe(`${width}x${height} in ${locale}`, () => {
      test.use({ viewport: { width, height }, locale });
      test("the credits and their link lie on the screen", async ({ page }) => {
        await page.addInitScript(() => localStorage.setItem("silent-night", '{"crumbs":1,"places":{}}'));
        await page.goto("/examples/silent-night/");
        await hut(page);
        await page.waitForTimeout(800); // the hut ignores input for a moment
        await page.keyboard.press("c");
        await page.waitForFunction(() => window.game.scene.isActive("credits"));
        const { left, right, bottom, thumb, view, words } = await page.evaluate(() => {
          const { link, scale } = window.game.scene.getScene("credits") as CreditsScene;
          const list = link.parentContainer.list[2] as typeof link;
          const { left, right } = list.getBounds();
          const area = link.input!.hitArea as Phaser.Geom.Rectangle;
          const thumb = Math.min(area.width, area.height) * scale.zoom;
          const view = [scale.width, scale.height];
          return { left, right, bottom: link.getBounds().bottom, thumb, view, words: list.text };
        });
        expect(words).toMatch(/^© 2026 Michael Dold, MIT.*Claude/);
        expect(left).toBeGreaterThanOrEqual(0);
        expect(right).toBeLessThanOrEqual(view[0]);
        expect(bottom).toBeLessThanOrEqual(view[1]);
        expect(thumb).toBeGreaterThanOrEqual(43.5);
      });
    });
