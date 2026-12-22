import { expect, test } from "@playwright/test";
import "../../tests/game";
import { hutWith, shot } from "./steps";
import { NIGHTS } from "./home/nights";
import type { MapScene } from "./home/map";
import type { Room } from "./home/rooms";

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
  expect(shown.map(({ dark }) => dark)).toEqual(NIGHTS.map((_, k) => k > 2));
  await page.mouse.click(shown[4].x, shown[4].y);
  expect(await page.evaluate(() => window.game.scene.isActive("map"))).toBe(true); // locked
  await page.mouse.click(shown[1].x, shown[1].y);
  await page.waitForFunction(() => window.game.scene.isActive("night"));
  expect(
    await page.evaluate(() => (window.game.scene.getScene("night") as unknown as { played: number }).played),
  ).toBe(1);
});

test("a tap on the hut's cat makes it purr, with a heart over it", async ({ page }, info) => {
  await hutWith(page, '{"crumbs":0,"nights":1,"met":1}');
  const cat = await page.evaluate(() => {
    const scene = window.game.scene.getScene("home");
    const zoom = scene.game.canvas.getBoundingClientRect().width / scene.scale.width;
    const { cat } = (scene as unknown as { room: { cat: Phaser.GameObjects.Image } }).room;
    const { centerX, centerY } = cat.getBounds();
    return { x: centerX * zoom, y: centerY * zoom };
  });
  await page.mouse.click(cat.x, cat.y);
  await page.waitForTimeout(250);
  await shot(page, info, "cat");
  const heart = await page.evaluate(
    () => (window.game.scene.getScene("home") as unknown as { room: Room }).room.heart.alpha,
  );
  expect(heart).toBeGreaterThan(0.3);
  expect(await page.evaluate(() => window.sound.played.purr)).toBe(1);
});
