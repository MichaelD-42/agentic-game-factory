import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import type { MenuScene } from "./home/menu";
import type { HomeScene } from "./home/scene";
import { go, hutWith, shot } from "./steps";
import type { NightScene } from "./night/scene";

const tap = async (page: Page, scene: string, x: number, y: number) => {
  const zoom = await page.evaluate((scene) => {
    const { game, scale } = window.game.scene.getScene(scene);
    return game.canvas.getBoundingClientRect().width / scale.width;
  }, scene);
  await page.mouse.click(x * zoom, y * zoom);
};

test("a grump more lives in the hut for each won night, and a tap makes an elf hop", async ({
  page,
}, info) => {
  await hutWith(page, '{"crumbs":5,"nights":2,"met":2}');
  const lodgers = () =>
    page.evaluate(() => (window.game.scene.getScene("home") as HomeScene).lodgers.map((l) => l.getBounds()));
  const two = await lodgers();
  expect(two).toHaveLength(2);
  await tap(page, "home", two[0].x + two[0].width / 2, two[0].y + two[0].height / 2);
  await page.waitForTimeout(90);
  expect((await lodgers())[0].y).toBeLessThan(two[0].y);
  await hutWith(page, '{"crumbs":5,"nights":5,"met":5}');
  await page.waitForTimeout(600);
  await shot(page, info, "household");
  expect(await lodgers()).toHaveLength(5);
});

test("what he wears is chosen in the hut, by key or tap, kept, and worn at night", async ({ page }, info) => {
  await hutWith(page, '{"crumbs":5,"nights":1,"met":1}');
  const worn = () =>
    page.evaluate(() => {
      const { wear, stash } = window.game.scene.getScene("home") as HomeScene;
      return [stash.wear, wear.image.visible];
    });
  expect(await worn()).toEqual([0, false]);
  await page.keyboard.press("o");
  await page.waitForTimeout(100);
  expect(await worn()).toEqual([1, true]);
  await shot(page, info, "scarf");
  const link = await page.evaluate(() => {
    const scene = window.game.scene.getScene("home");
    const text = scene.children.list.find((o) => (o as Phaser.GameObjects.Text).text?.includes("scarf"));
    return (text as Phaser.GameObjects.Text).getBounds();
  });
  await tap(page, "home", link.x + link.width / 2, link.y + link.height / 2);
  await page.keyboard.press("o");
  await page.waitForTimeout(100);
  expect(await worn()).toEqual([3, true]);
  await go(page);
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(300);
  await shot(page, info, "antlers");
  const at = await page.evaluate(() => {
    const { figure } = window.game.scene.getScene("night") as NightScene;
    const { sprite, wear } = figure as unknown as {
      sprite: Phaser.GameObjects.Image;
      wear: typeof figure.wear;
    };
    return [wear.image.visible, wear.image.texture.key, wear.image.x - sprite.x, wear.image.y - sprite.y];
  });
  await page.keyboard.up("ArrowRight");
  expect(at).toEqual([true, "wear-antlers-side", 0, 0]);
});

test("on the title the Wichtel hops at a tap, and a grump peeks over the snow", async ({ page }, info) => {
  await page.goto("/examples/silent-night/");
  await page.waitForFunction(() => window.game?.scene.isActive("menu"));
  const title = () =>
    page.evaluate(() => {
      const { wichtel, peeker } = (
        window.game.scene.getScene("menu") as unknown as { title: MenuScene["title"] }
      ).title;
      const { centerX, centerY } = wichtel.getBounds();
      return { wichtel: wichtel.y, peeker: peeker.y, x: centerX, y: centerY };
    });
  const before = await title();
  await page.waitForFunction(
    (y) =>
      (window.game.scene.getScene("menu") as unknown as { title: MenuScene["title"] }).title.peeker.y <
      y - 20,
    before.peeker,
  );
  await shot(page, info, "peek");
  await tap(page, "menu", before.x, before.y + 20);
  await page.waitForTimeout(110);
  expect((await title()).wichtel).toBeLessThan(before.wichtel);
  await page.waitForTimeout(200);
  await shot(page, info, "greet");
});
