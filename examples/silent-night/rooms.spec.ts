import { expect, test } from "@playwright/test";
import "../../tests/game";
import { hutWith } from "./steps";
import type { MapScene } from "./home/map";

test("on the road a place not open yet is dark, the open ones are lit, and a tap on one starts its night", async ({
  page,
}) => {
  await hutWith(page, '{"crumbs":0,"nights":2,"met":2}');
  await page.evaluate(() => window.game.scene.start("map"));
  await page.waitForFunction(() => window.game.scene.isActive("map"));
  const places = () =>
    page.evaluate(() => {
      const scene = window.game.scene.getScene("map") as MapScene;
      const zoom = scene.game.canvas.getBoundingClientRect().width / scene.scale.width;
      return scene.road.places.map((place) => {
        const { centerX, centerY } = place.getBounds();
        return { dark: place.tintTopLeft !== 0xffffff, x: centerX * zoom, y: centerY * zoom };
      });
    });
  const shown = await places();
  expect(shown.map(({ dark }) => dark)).toEqual([false, false, false, true, true]);
  await page.mouse.click(shown[4].x, shown[4].y);
  expect(await page.evaluate(() => window.game.scene.isActive("map"))).toBe(true); // locked
  await page.mouse.click(shown[1].x, shown[1].y);
  await page.waitForFunction(() => window.game.scene.isActive("night"));
  expect(
    await page.evaluate(() => (window.game.scene.getScene("night") as unknown as { played: number }).played),
  ).toBe(1);
});
