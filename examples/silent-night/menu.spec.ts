import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { NIGHTS } from "./home/nights";
import { hut, open, shot, stashed } from "./steps";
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
  await page.evaluate(
    (crumbs) => localStorage.setItem("silent-night", JSON.stringify({ crumbs, places: {} })),
    crumbs,
  );
  await page.evaluate(() => localStorage.setItem("silent-night-muted", "1"));
  await page.reload();
  await menu(page);
}

test("a new player's menu offers a new game, which plays the story", async ({ page }) => {
  await page.goto("/examples/silent-night/");
  await menu(page);
  expect(await labels(page)).toEqual(["New game"]);
  await page.keyboard.press("Enter");
  expect(await labels(page)).toEqual(["Cosy", "Merry", "Frost"]);
  await page.keyboard.press("Enter"); // Merry is chosen first
  await page.waitForFunction(() => window.game.scene.isActive("intro"));
  expect(await stashed(page)).toMatchObject({ cosy: false, frost: 0 });
});

test("a new game's mode says what it does, Escape goes back, and Cosy or Frost is what the nights start with", async ({
  page,
}) => {
  const line = () => page.evaluate(() => (window.game.scene.getScene("menu") as MenuScene).line.text);
  for (const [steps, saved] of [
    [["ArrowUp"], { cosy: true, frost: 0 }],
    [["ArrowDown"], { cosy: false, frost: (1 << NIGHTS.length) - 1 }],
  ] as const) {
    await openWith(page, 0);
    await page.keyboard.press("Enter");
    expect(await line()).toContain("Christmas night");
    await page.keyboard.press("Escape");
    expect(await labels(page)).toEqual(["New game"]);
    await page.keyboard.press("Enter");
    for (const key of steps) await page.keyboard.press(key);
    expect(await line()).toContain(saved.cosy ? "cocoa wakes him" : "brave Wichtels");
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => window.game.scene.isActive("intro"));
    expect(await stashed(page)).toMatchObject(saved);
  }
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
  await page.keyboard.press("Enter"); // Merry
  await page.waitForFunction(() => window.game.scene.isActive("intro"));
  expect(await stashed(page)).toMatchObject({ crumbs: 0 });
  expect(await page.evaluate(() => localStorage.getItem("silent-night-muted"))).toBe("1");
});

test("Escape pauses the night, and Continue goes on where it stopped", async ({ page }) => {
  await open(page);
  await page.keyboard.press("Escape");
  await menu(page);
  expect(await labels(page)).toEqual(["Continue", "Home to the hut", "New game"]);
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
  const third = await page.evaluate(() => {
    const { x, y } = (window.game.scene.getScene("menu") as MenuScene).frames[2].getBounds();
    return [x + 10, y + 5] as const;
  });
  const newGame = await at(...third);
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

const active = (page: Page) =>
  page.evaluate(() => window.game.scene.getScenes(true).map((scene) => scene.scene.key));

/** Escape opens the menu over the screen shown, and Enter on Continue gives exactly that screen back. */
async function pauses(page: Page, screens: string[]) {
  await expect.poll(() => active(page)).toEqual(screens);
  await page.keyboard.press("Escape");
  await menu(page);
  expect(await active(page)).toEqual(["menu"]);
  expect((await labels(page))[0]).toBe("Continue");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300); // time for the screen to take that Enter as its own
  expect(await active(page)).toEqual(screens);
}

test("Escape opens the menu over the story, the level-up cards and the sleepy screen", async ({ page }) => {
  await page.goto("/examples/silent-night/");
  await menu(page);
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter"); // Merry
  await page.waitForFunction(() => window.game.scene.isActive("intro"));
  await page.waitForTimeout(400);
  await pauses(page, ["intro"]);
  await open(page);
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.offer = ["count", "power", "quick"];
  });
  await page.waitForFunction(() => window.game.scene.isActive("cards"));
  await page.waitForTimeout(400);
  await pauses(page, ["cards"]);
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => window.game.scene.isActive("night"));
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.cocoa = 1;
    night.horde.spawnAt(night.wichtel.x, night.wichtel.y);
  });
  await page.waitForFunction(() => window.game.scene.isActive("sleepy"));
  await page.waitForTimeout(1500);
  await pauses(page, ["sleepy"]);
});

test("Escape opens the menu in the hut, and a new game from there starts over", async ({ page }) => {
  await openWith(page, 12);
  await hut(page);
  await page.waitForTimeout(800); // the hut ignores input for a moment
  await pauses(page, ["home"]);
  await page.keyboard.press("Escape");
  await menu(page);
  for (const key of ["ArrowDown", "Enter", "ArrowDown", "Enter", "Enter"]) await page.keyboard.press(key);
  await expect.poll(() => active(page)).toEqual(["intro"]);
  expect(await stashed(page)).toMatchObject({ crumbs: 0 });
});

for (const [shape, width, height] of [
  ["a full-HD screen", 1920, 1080],
  ["an upright phone", 390, 844],
  ["a phone on its side", 844, 390],
] as const)
  test(`on ${shape} the start screen's entries and texts stay in view and off each other, and its picture moves`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height });
    await openWith(page, 1234);
    const line = () => page.evaluate(() => (window.game.scene.getScene("menu") as MenuScene).line.text);
    expect(await line()).toBe("1234 crumbs kept");
    await page.keyboard.press("l");
    expect(await line()).toBe("1234 Krümel da");
    const boxes = await page.evaluate(() => {
      const { frames, line, language, scale } = window.game.scene.getScene("menu") as MenuScene;
      const box = (o: { getBounds(): Phaser.Geom.Rectangle }) => {
        const { left, right, top, bottom } = o.getBounds();
        return { left, right, top, bottom };
      };
      return { all: [language, line, ...frames].map(box), width: scale.width, height: scale.height };
    });
    boxes.all.forEach((b, i) => {
      expect(b.left).toBeGreaterThanOrEqual(0);
      expect(b.right).toBeLessThanOrEqual(boxes.width);
      expect(b.bottom).toBeLessThanOrEqual(boxes.height);
      if (i > 0) expect(b.top).toBeGreaterThanOrEqual(boxes.all[i - 1].bottom - 1); // each under the one before
    });
    const heights = () =>
      page.evaluate(() => {
        const { world, friends } = (window.game.scene.getScene("menu") as MenuScene).title;
        return [...world.list, ...friends.list].map((o) => (o as Phaser.GameObjects.Image).y).join();
      });
    const before = await heights();
    await expect.poll(heights).not.toBe(before);
    await shot(page, info, "start");
  });

test("the title's Wichtel moves, and each cookie he throws makes a grump of the crowd smile", async ({
  page,
}, info) => {
  await openWith(page, 0);
  const seen = () =>
    page.evaluate(() => {
      const { title } = window.game.scene.getScene("menu") as MenuScene;
      return [title.wichtel.frame.name, title.toss.fed.filter(({ happy }) => happy).length] as const;
    });
  expect((await seen())[1]).toBe(0);
  const poses = new Set<string>();
  const upTo = (count: number) =>
    expect
      .poll(
        async () => {
          const [pose, smiling] = await seen();
          poses.add(pose);
          return smiling;
        },
        { intervals: [100], timeout: 9000 },
      )
      .toBe(count);
  await upTo(1);
  await shot(page, info, "title-first");
  await upTo(2);
  expect(poses.size).toBeGreaterThanOrEqual(5); // breathing, and an arm that throws
});
