import { expect, test, type Page, type TestInfo } from "@playwright/test";
import "../../tests/game";
import type { HomeScene } from "./home/scene";
import type { MenuScene } from "./home/menu";
import { planted } from "./planted";
import type { NightScene } from "./night/scene";
import { go, hut, shot } from "./steps";

const labels = (page: Page) => page.evaluate(() => (window.game.scene.getScene("menu") as MenuScene).labels);
const active = (page: Page) =>
  page.evaluate(() => window.game.scene.getScenes(true).map((scene) => scene.scene.key));
const save = (page: Page, key: string) => page.evaluate((key) => localStorage.getItem(key), key);
const crumbs = async (page: Page, key: string) =>
  (JSON.parse((await save(page, key)) ?? "{}") as { crumbs?: number }).crumbs;

async function menu(page: Page) {
  await page.waitForFunction(() => window.game?.scene.isActive("menu"));
  await page.waitForTimeout(400); // it ignores keys for a moment
}

async function press(page: Page, ...keys: string[]) {
  for (const key of keys) await page.keyboard.press(key);
}

/** Opens the game on these saves, Game 1 first. */
async function openWith(page: Page, ...saves: string[]) {
  await page.goto("/examples/silent-night/");
  await page.evaluate(
    (saves) =>
      saves.forEach((save, n) => localStorage.setItem(n ? `silent-night-${n + 1}` : "silent-night", save)),
    saves.map(planted),
  );
  await page.reload();
  await menu(page);
}

/** Where the middle of entry `i` is on the page. */
const middle = (page: Page, i: number) =>
  page.evaluate((i) => {
    const { frames, scale } = window.game.scene.getScene("menu") as MenuScene;
    const { centerX, centerY } = frames[i].getBounds();
    const { left, top } = scale.canvas.getBoundingClientRect();
    const dpr = scale.canvas.width / scale.canvas.getBoundingClientRect().width;
    return [
      left + (centerX * scale.canvas.width) / scale.width / dpr,
      top + (centerY * scale.canvas.height) / scale.height / dpr,
    ] as const;
  }, i);

async function hold(page: Page, i: number, ms: number) {
  await page.mouse.move(...(await middle(page, i)));
  await page.mouse.down();
  await page.waitForTimeout(ms);
  await page.mouse.up();
}

test("a second game starts beside the first, Continue opens the one played last, and the first goes on as it was", async ({
  page,
}) => {
  await openWith(page, '{"crumbs":500,"nights":3,"met":2}');
  const before = await save(page, "silent-night");
  expect(await labels(page)).toEqual(["Continue: Game 1", "Choose game"]);
  await press(page, "ArrowDown", "Enter");
  expect(await labels(page)).toEqual(["Game 1", "Game 2", "Game 3"]);
  await press(page, "ArrowRight", "Enter"); // an empty one asks how hard
  expect(await labels(page)).toEqual(["Cosy", "Merry", "Frost"]);
  await press(page, "Enter");
  await page.waitForFunction(() => window.game.scene.isActive("intro"));
  expect(await save(page, "silent-night")).toBe(before);
  await page.evaluate((save) => localStorage.setItem("silent-night-2", save), planted('{"crumbs":7}'));
  await page.reload();
  await menu(page);
  expect(await labels(page)).toEqual(["Continue: Game 2", "Choose game"]);
  await press(page, "ArrowDown", "Enter", "ArrowLeft", "Enter");
  await page.waitForFunction(() => window.game.scene.isActive("home"));
  expect(await page.evaluate(() => (window.game.scene.getScene("home") as HomeScene).stash.crumbs)).toBe(500);
});

test("another game chosen in the middle of a night leaves the night's crumbs in the old one", async ({
  page,
}) => {
  await openWith(page, '{"crumbs":5,"nights":2,"met":2}', '{"crumbs":80}');
  await hut(page);
  await go(page);
  const tonight = await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.safe = 1e9;
    return (night.crumbs = 40);
  });
  await page.waitForTimeout(400);
  await press(page, "Escape");
  await menu(page);
  await press(page, "ArrowDown", "ArrowDown", "Enter", "Enter"); // the game paused under it just goes on
  await expect.poll(() => active(page)).toEqual(["night"]);
  await press(page, "Escape");
  await menu(page);
  await press(page, "ArrowDown", "ArrowDown", "Enter", "ArrowRight", "Enter");
  await expect.poll(() => active(page)).toEqual(["home"]);
  expect(await crumbs(page, "silent-night")).toBeGreaterThanOrEqual(5 + tonight);
  expect(await crumbs(page, "silent-night-2")).toBe(80);
});

test("only a long hold and the typed word empty a game, and only that one", async ({ page }) => {
  test.setTimeout(60_000);
  await openWith(page, '{"crumbs":500,"nights":3}', '{"crumbs":80,"nights":1}');
  const asked: string[] = [];
  let answer: string | undefined;
  page.on("dialog", (dialog) => {
    asked.push(dialog.message());
    void (answer === undefined ? dialog.dismiss() : dialog.accept(answer));
  });
  await press(page, "ArrowDown", "Enter");
  await hold(page, 2, 5400); // an empty one has nothing to erase: it asks how hard, as on a tap
  expect(await labels(page)).toEqual(["Cosy", "Merry", "Frost"]);
  await press(page, "Escape", "ArrowDown", "Enter");
  expect(asked).toEqual([]);
  for (const said of [undefined, "", "no"]) {
    answer = said;
    await hold(page, 1, 5400);
    await expect.poll(() => asked.length).toBeGreaterThan(0);
    expect(asked.pop()).toContain("Erase Game 2");
    expect(await labels(page)).toEqual(["Game 1", "Game 2", "Game 3"]);
    expect(await crumbs(page, "silent-night-2")).toBe(80);
  }
  answer = "yes";
  await hold(page, 1, 5400);
  await expect.poll(() => save(page, "silent-night-2")).toBeNull();
  expect(await crumbs(page, "silent-night")).toBe(500);
  asked.length = 0;
  await hold(page, 0, 1500); // a child's long tap plays it
  await expect.poll(() => active(page)).toEqual(["home"]);
  expect(asked).toEqual([]);
});

test("the game paused under the menu can be emptied too, and its night does not come back", async ({
  page,
}) => {
  await openWith(page, '{"crumbs":500,"nights":3,"met":2}');
  await hut(page);
  await go(page);
  await page.waitForTimeout(400);
  await press(page, "Escape");
  await menu(page);
  await press(page, "ArrowDown", "ArrowDown", "Enter");
  page.on("dialog", (dialog) => void dialog.accept("YES"));
  await hold(page, 0, 5400);
  await expect.poll(() => labels(page)).toEqual(["New game"]);
  expect(await active(page)).toEqual(["menu"]);
  expect(await save(page, "silent-night")).toBeNull();
});

/** The three cards show what their games hold and lie on the screen. */
async function check(page: Page, info: TestInfo, name: string) {
  const seen = await page.evaluate(() => {
    const { frames, line, scale, children } = window.game.scene.getScene("menu") as MenuScene;
    const words: string[] = [];
    const walk = (o: Phaser.GameObjects.GameObject) => {
      if (o.type === "Container") (o as Phaser.GameObjects.Container).list.forEach(walk);
      if (o.type === "Text") words.push((o as Phaser.GameObjects.Text).text);
      const key = (o as Phaser.GameObjects.Image).texture?.key ?? "";
      if (key.startsWith("room-place")) words.push(key);
    };
    children.list.forEach(walk);
    const boxes = frames.map((frame) => frame.getBounds());
    return {
      words,
      inside: boxes.every(
        (b) => b.left >= 0 && b.right <= scale.width && b.top >= 0 && b.bottom <= scale.height,
      ),
      apart: boxes.every((b, i) => i === 0 || b.left >= boxes[i - 1].right || b.top >= boxes[i - 1].bottom),
      under:
        line.getBounds().bottom <= boxes[0].top &&
        line.getBounds().left >= 0 &&
        line.getBounds().right <= scale.width,
    };
  });
  await shot(page, info, name);
  expect(seen.words).toEqual(
    expect.arrayContaining([
      "Spiel 1",
      "Gemütlich",
      "room-place-5",
      "Spiel 2",
      "Frost",
      "room-place-8",
      "Spiel 3",
      "Leer",
    ]),
  );
  expect(seen).toMatchObject({ inside: true, apart: true, under: true });
}

for (const [shape, width, height] of [
  ["a desktop", 960, 540],
  ["an iPad", 1024, 768],
  ["an upright iPad", 768, 1024],
  ["a small phone", 320, 568],
  ["a small phone on its side", 568, 320],
] as const)
  test.describe(`on ${shape}`, () => {
    test.use({ viewport: { width, height }, locale: "de-DE", hasTouch: true });
    test("the three cards show the latest night and how hard it is, inside the screen and off each other", async ({
      page,
    }, info) => {
      await openWith(
        page,
        '{"crumbs":1234,"nights":5,"met":5,"cosy":true}',
        '{"crumbs":80,"nights":"all","frost":511}',
      );
      await press(page, "ArrowDown", "Enter");
      await check(page, info, "start");
      await press(page, "Escape");
      await hut(page);
      await page.waitForTimeout(800);
      await press(page, "Escape");
      await menu(page);
      await press(page, "ArrowDown", "Enter");
      await check(page, info, "paused");
      await page.touchscreen.tap(...(await middle(page, 1)));
      await page.waitForFunction(() => window.game.scene.isActive("home"));
      expect(await page.evaluate(() => localStorage.getItem("silent-night-game"))).toBe("1");
    });
  });
