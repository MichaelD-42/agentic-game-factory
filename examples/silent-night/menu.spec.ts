import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { hut, open } from "./steps";
import type { MenuScene } from "./home/menu";
import type { NightScene } from "./night/scene";

const labels = (page: Page) => page.evaluate(() => (window.game.scene.getScene("menu") as MenuScene).labels);
const clock = (page: Page) =>
  page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.clock);
const save = (page: Page) => page.evaluate(() => localStorage.getItem("silent-night"));

/** Waits for the menu, past the moment it ignores keys. */
async function menu(page: Page) {
  await page.waitForFunction(() => window.game?.scene.isActive("menu"));
  await page.waitForTimeout(400);
}

async function openWith(page: Page, crumbs: number) {
  await page.goto("/examples/silent-night/");
  await page.evaluate((crumbs) => localStorage.setItem("silent-night", JSON.stringify({ crumbs })), crumbs);
  await page.evaluate(() => localStorage.setItem("silent-night-muted", "1"));
  await page.reload();
  await menu(page);
}

test("a new player's menu offers a new game, which plays the story", async ({ page }) => {
  await page.goto("/examples/silent-night/");
  await menu(page);
  expect(await labels(page)).toEqual(["New game"]);
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => window.game.scene.isActive("intro"));
});

test("with a save, Continue comes first and opens the hut", async ({ page }) => {
  await openWith(page, 12);
  expect(await labels(page)).toEqual(["Continue", "New game"]);
  await hut(page);
});

test("a new game asks first: No keeps the save, Yes erases it but not the mute choice", async ({ page }) => {
  await openWith(page, 12);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  expect(await labels(page)).toEqual(["No", "Yes, start over"]);
  await page.keyboard.press("Enter"); // No is chosen first
  expect(await labels(page)).toEqual(["Continue", "New game"]);
  expect(await save(page)).toContain("12");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => window.game.scene.isActive("intro"));
  expect(await save(page)).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem("silent-night-muted"))).toBe("1");
});

test("Escape pauses the night, and Continue goes on where it stopped", async ({ page }) => {
  await open(page);
  await page.keyboard.press("Escape");
  await menu(page);
  expect(await labels(page)).toEqual(["Continue", "New game"]);
  const stopped = await clock(page);
  await page.waitForTimeout(500);
  expect(await clock(page)).toBe(stopped);
  await page.keyboard.press("Enter");
  await expect.poll(() => clock(page)).toBeGreaterThan(stopped);
  expect(await clock(page)).toBeLessThan(stopped + 5); // the same night, not a new one
});

test("a tap on the pause icon opens the menu, and a tap on New game asks before it leaves the night", async ({
  page,
}) => {
  await open(page);
  const at = (x: number, y: number) =>
    page.evaluate(
      ([x, y]) => {
        const { scale } = window.game;
        const { left, top } = scale.canvas.getBoundingClientRect();
        return { x: left + x * scale.zoom, y: top + y * scale.zoom };
      },
      [x, y] as const,
    );
  const pause = await page.evaluate(() => {
    const { icon } = (window.game.scene.getScene("night") as NightScene).pauser;
    return [icon.x - icon.width / 2, icon.y + icon.height / 2] as const;
  });
  const icon = await at(...pause);
  await page.mouse.click(icon.x, icon.y);
  await menu(page);
  const second = await page.evaluate(() => {
    const { x, y } = (window.game.scene.getScene("menu") as MenuScene).frames[1].getBounds();
    return [x + 10, y + 5] as const;
  });
  const newGame = await at(...second);
  await page.mouse.click(newGame.x, newGame.y);
  expect(await labels(page)).toEqual(["No", "Yes, start over"]);
});

test("an arrow let go while paused does not keep the Wichtel walking", async ({ page }) => {
  await open(page);
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(200);
  await page.keyboard.press("Escape");
  await menu(page);
  await page.keyboard.up("ArrowRight");
  await page.keyboard.press("Escape"); // closes the menu too
  await page.waitForFunction(() => window.game.scene.isActive("night"));
  await page.waitForTimeout(200);
  const moved = await page.evaluate(() => {
    const { wichtel: w } = window.game.scene.getScene("night") as NightScene;
    return w.x - w.prevX;
  });
  expect(moved).toBe(0);
});
