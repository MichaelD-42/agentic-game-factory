import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { door, hut, hutWith, shot, stashed, win } from "./steps";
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
  expect(await map(page)).toEqual({ chosen: 0, open: [true, false, false, false, false, false] });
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
  expect(await map(page)).toEqual({ chosen: 1, open: [true, true, false, false, false, false] });
  await page.waitForTimeout(400); // the map fades in
  await page.keyboard.press("ArrowLeft");
  expect((await map(page)).chosen).toBe(0);
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => window.game.scene.isActive("night") && !window.game.scene.isActive("map"));
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.crumbs = 7;
    night.clock = 60;
  });
  await win(page);
  const saved = await stashed(page);
  expect(saved.won).toBe(1);
  expect(saved.best[0]).toBeGreaterThan(0); // its time is kept for the map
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
  expect(await map(page)).toEqual({ chosen: 1, open: [true, true, false, false, false, false] });
  await page.waitForTimeout(400); // the map fades in
  await page.keyboard.press("ArrowRight"); // night 3 is locked: it cannot be chosen
  expect((await map(page)).chosen).toBe(1);
  await shot(page, info, "night-map-village");
});

test("after night 6 every sign is open, and the map chooses the castle", async ({ page }, info) => {
  await hutWith(page, '{"crumbs":5,"nights":6,"met":5}');
  await door(page);
  expect(await map(page)).toEqual({ chosen: 5, open: [true, true, true, true, true, true] });
  await page.waitForTimeout(400); // the map fades in
  await page.keyboard.press("ArrowLeft"); // every sign can be chosen
  expect((await map(page)).chosen).toBe(4);
  await shot(page, info, "night-map-open");
});

const frosty = (page: Page) =>
  page.evaluate(() => {
    const { frost, starred } = window.game.scene.getScene("map") as MapScene;
    return { frost, starred };
  });
const OFF = [false, false, false, false, false, false];

test("Frost turned on for night 1 keeps its crumbs at 1.5x, and its win shows a frost star on the sign after a reload", async ({
  page,
}, info) => {
  await hutWith(page, '{"crumbs":5}');
  await door(page);
  await page.waitForTimeout(400); // the map fades in
  expect(await frosty(page)).toEqual({ frost: OFF, starred: OFF });
  await page.keyboard.press("KeyF");
  expect((await frosty(page)).frost).toEqual([true, false, false, false, false, false]);
  expect((await stashed(page)).frost).toBe(1);
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => window.game.scene.isActive("night") && !window.game.scene.isActive("map"));
  expect(
    await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.horde.frost),
  ).toBe(150); // percent of a plain night's grump points
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.crumbs = 10;
    night.dropped.alive.fill(0); // only the 10 count
  });
  await win(page);
  const picked = await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    return night.crumbs + night.dropped.lying;
  });
  expect(picked).toBeGreaterThanOrEqual(10);
  const saved = await stashed(page);
  expect(saved.crumbs).toBe(5 + Math.round(1.5 * picked));
  expect(saved.frosted).toBe(1);
  await page.reload();
  await hut(page);
  await door(page);
  await page.waitForTimeout(400); // the map fades in
  expect(await frosty(page)).toEqual({
    frost: [true, false, false, false, false, false],
    starred: [true, false, false, false, false, false],
  });
  await shot(page, info, "night-map-frost");
});

test("F turns Frost off again, Up and Down still choose signs, and a locked sign has no snowflake", async ({
  page,
}) => {
  await hutWith(page, '{"crumbs":5,"nights":1,"met":1,"frost":1}');
  await door(page);
  await page.waitForTimeout(400); // the map fades in
  expect((await map(page)).chosen).toBe(1);
  await page.keyboard.press("ArrowUp");
  expect((await map(page)).chosen).toBe(0);
  expect((await frosty(page)).frost[0]).toBe(true);
  await page.keyboard.press("KeyF");
  expect(await frosty(page)).toEqual({ frost: OFF, starred: OFF });
  expect((await stashed(page)).frost).toBe(0);
  await page.keyboard.press("ArrowDown");
  expect((await map(page)).chosen).toBe(1);
  expect(
    await page.evaluate(() => (window.game.scene.getScene("map") as MapScene).flakes.map(Boolean)),
  ).toEqual([true, true, false, false, false, false]);
});

/** Night k's snowflake's tap target: its middle and size, in CSS px. */
const flake = (page: Page, k: number) =>
  page.evaluate((k) => {
    const { flakes } = window.game.scene.getScene("map") as MapScene;
    const { left, top } = window.game.scale.canvas.getBoundingClientRect();
    const { zoom } = window.game.scale;
    const b = flakes[k]!.getBounds();
    return [left + b.centerX * zoom, top + b.centerY * zoom, b.width * zoom, b.height * zoom];
  }, k);

// Upright, the narrowest view the map supports: 390 art px across.
test.describe("on a 390x844 phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("a tap on night 1's snowflake turns Frost on and another turns it off, without starting the night", async ({
    page,
  }, info) => {
    await hutWith(page, '{"crumbs":5}');
    await door(page);
    await page.waitForTimeout(400); // the map fades in
    const [x, y, w, h] = await flake(page, 0);
    expect(Math.min(w, h)).toBeGreaterThanOrEqual(44); // CSS px: a thumb's tap target
    await page.touchscreen.tap(x, y);
    expect((await frosty(page)).frost[0]).toBe(true);
    await shot(page, info, "night-map-frost-390");
    await page.touchscreen.tap(x, y);
    expect((await frosty(page)).frost[0]).toBe(false);
    await page.touchscreen.tap(x, y);
    expect((await stashed(page)).frost).toBe(1);
    expect(await page.evaluate(() => window.game.scene.isActive("map"))).toBe(true); // the snowflake never starts the night
  });

  test("a tap on another night's snowflake chooses that night, so the line under the signs tells of it", async ({
    page,
  }) => {
    await hutWith(page, '{"crumbs":5,"nights":1,"met":1}');
    await door(page);
    await page.waitForTimeout(400); // the map fades in
    expect((await map(page)).chosen).toBe(1);
    const [x, y] = await flake(page, 0);
    await page.touchscreen.tap(x, y);
    expect((await map(page)).chosen).toBe(0);
    expect((await frosty(page)).frost).toEqual([true, false, false, false, false, false]);
    expect(await page.evaluate(() => (window.game.scene.getScene("map") as MapScene).frosty.text)).toContain(
      "crumbs x1.5",
    );
  });
});

/** Where the road lies, and whether the chosen night's sign is whole in the view. */
const lies = (page: Page) =>
  page.evaluate(() => {
    const { road, frames, chosen, scale } = window.game.scene.getScene("map") as MapScene;
    const { left, right, top, bottom } = frames[chosen].getBounds();
    return {
      at: road.track.x + road.track.y,
      whole: left >= 0 && top >= 0 && right <= scale.width && bottom <= scale.height,
    };
  });

for (const [width, height, dx, dy] of [
  [960, 540, -90, 0],
  [320, 568, 0, -90],
])
  test(`on a ${width}x${height} screen the road scrolls to the chosen night, and a drag moves it and starts none`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await hutWith(page, '{"crumbs":5,"nights":6,"met":6}');
    await door(page);
    await page.waitForTimeout(400); // the map fades in
    for (let k = 0; k < 9; k++) {
      expect((await lies(page)).whole).toBe(true);
      await page.keyboard.press("ArrowLeft");
      await page.waitForTimeout(350); // the road slides there
    }
    const before = (await lies(page)).at;
    const { x, y } = await page.evaluate(() => {
      const { road, scale } = window.game.scene.getScene("map") as MapScene;
      const { centerX, centerY } = road.places[1].getBounds();
      return { x: centerX * scale.zoom, y: centerY * scale.zoom };
    });
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx, y + dy, { steps: 5 });
    await page.mouse.up();
    await page.waitForTimeout(300);
    expect((await lies(page)).at).toBeLessThan(before - 20);
    expect(await page.evaluate(() => window.game.scene.isActive("map"))).toBe(true);
    await page.mouse.click(x + dx, y + dy);
    await page.waitForFunction(() => window.game.scene.isActive("night"));
  });
