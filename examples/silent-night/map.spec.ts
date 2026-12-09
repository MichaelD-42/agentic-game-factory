import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { door, hutWith, shot, win } from "./steps";
import type { MapScene } from "./home/map";
import type { NightScene } from "./night/scene";

const map = (page: Page) =>
  page.evaluate(() => {
    const { chosen, open } = window.game.scene.getScene("map") as MapScene;
    return { chosen, open };
  });

test("on a new save the door opens the night map with night 1 chosen, and Enter starts it", async ({
  page,
}, info) => {
  await hutWith(page, '{"crumbs":5}');
  await door(page);
  expect(await map(page)).toEqual({ chosen: 0, open: [true, false, false, false, false] });
  await page.waitForTimeout(400); // the map fades in
  await shot(page, info, "night-map");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => window.game.scene.isActive("night") && !window.game.scene.isActive("map"));
  expect(await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).played)).toBe(0);
});

test("won night 1 replays for crumbs, and its win frees no elf and leaves the nights won", async ({
  page,
}) => {
  await hutWith(page, '{"crumbs":10,"nights":1,"met":1}');
  await door(page);
  expect(await map(page)).toEqual({ chosen: 1, open: [true, true, false, false, false] });
  await page.waitForTimeout(400); // the map fades in
  await page.keyboard.press("ArrowLeft");
  expect((await map(page)).chosen).toBe(0);
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => window.game.scene.isActive("night") && !window.game.scene.isActive("map"));
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.crumbs = 7;
  });
  await win(page);
  const saved = await page.evaluate(
    () => JSON.parse(localStorage.getItem("silent-night") ?? "{}") as { nights: number; crumbs: number },
  );
  expect(saved.nights).toBe(1);
  expect(saved.crumbs).toBeGreaterThanOrEqual(17); // 7 picked up, and any still lying swept to him
  const said = await page.evaluate(() =>
    window.game.scene
      .getScene("won")
      .children.list.flatMap((o) => ("list" in o ? (o.list as unknown[]) : [o]))
      .map((o) => (o as { text?: string }).text ?? "")
      .join(" "),
  );
  expect(said).not.toContain("free");
});

test("one won night opens night 2, the village, and chooses it, and night 3 stays locked", async ({
  page,
}, info) => {
  await hutWith(page, '{"crumbs":5,"nights":1,"met":1}');
  await door(page);
  expect(await map(page)).toEqual({ chosen: 1, open: [true, true, false, false, false] });
  await page.waitForTimeout(400); // the map fades in
  await page.keyboard.press("ArrowRight"); // night 3 is locked: it cannot be chosen
  expect((await map(page)).chosen).toBe(1);
  await shot(page, info, "night-map-village");
});

test("every sign of a night not built yet stays locked, whatever the save says", async ({ page }, info) => {
  await hutWith(page, '{"crumbs":5,"nights":4,"met":4}');
  await door(page);
  expect(await map(page)).toEqual({ chosen: 1, open: [true, true, false, false, false] });
  await page.waitForTimeout(400); // the map fades in
  await page.keyboard.press("ArrowRight"); // a locked sign cannot be chosen
  expect((await map(page)).chosen).toBe(1);
  await shot(page, info, "night-map-locked");
});
