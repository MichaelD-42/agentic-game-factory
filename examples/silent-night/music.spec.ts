import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { nth } from "./home/nights";
import { go, hutWith, open, wake, win } from "./steps";
import type { NightScene } from "./night/scene";
import { DELIVERIES } from "./night/chimneys";

const mood = (page: Page) => page.evaluate(() => window.sound.mood);

type Who = keyof typeof window.sound.notes;
const notes = (page: Page) => page.evaluate(() => ({ ...window.sound.notes }));
/** Waits until each of these players has started a note from now on. */
async function hears(page: Page, ...players: Who[]) {
  const before = await notes(page);
  for (const who of players)
    await expect.poll(async () => (await notes(page))[who] > before[who], { message: who }).toBe(true);
}
/** The players who start a note within 2 s, once the notes handed on 0.3 s ahead are out. */
async function band(page: Page) {
  await page.waitForTimeout(500);
  const before = await notes(page);
  await page.waitForTimeout(2000);
  const after = await notes(page);
  return (Object.keys(after) as Who[]).filter((who) => after[who] > before[who]).sort();
}

test("the woods' band gains sleigh bells for the last delivery, gives way to the General's and stops at the win", async ({
  page,
}) => {
  const broken: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("no samples")) broken.push(message.text());
  });
  await open(page);
  await expect.poll(() => mood(page)).toBe("calm");
  await hears(page, "kantele", "harp", "cellos");
  expect(await band(page)).toEqual(["cellos", "harp", "kantele"]);
  await page.evaluate((delivered) => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.safe = 1e9;
    night.joy = -Infinity;
    night.chimney.delivered = delivered;
  }, DELIVERIES - 1);
  await expect.poll(() => mood(page)).toBe("late");
  await hears(page, "glock", "perc");
  await page.evaluate(() => {
    (window.game.scene.getScene("night") as NightScene).night.chimney.delivered = 4;
  });
  await expect.poll(() => mood(page)).toBe("boss");
  await hears(page, "horn", "tuba", "timp");
  await win(page);
  expect(await mood(page)).toBe("quiet");
  expect(await band(page)).toEqual([]);
  expect(broken).toEqual([]);
});

test("a crowd builds the music's tension, and a delivery releases it", async ({ page }) => {
  await open(page);
  await hears(page, "kantele");
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.safe = 1e9;
    night.joy = -Infinity;
    night.cocoa = 1;
    night.cookies.wait = 1e9; // the crowd stays grumpy
    for (let i = 0; i < 20; i++) night.horde.spawnAt(night.wichtel.x + 30 + i, night.wichtel.y);
  });
  await expect.poll(() => page.evaluate(() => window.sound.tension), { timeout: 15000 }).toBeGreaterThan(2);
  await hears(page, "perc", "spic"); // the heartbeat
  await page.evaluate(() => {
    (window.game.scene.getScene("night") as NightScene).night.cheer = 1;
  });
  await expect.poll(() => page.evaluate(() => window.sound.tension)).toBe(0);
  const relief = await band(page);
  expect(relief).toContain("glock");
  expect(relief).not.toContain("spic");
});

test("the music waits for the first input, then plays", async ({ page }) => {
  // The game waits for its font: late, it starts with every sample already loaded.
  await page.route("**/*.woff2", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.continue();
  });
  const warnings: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("AudioContext")) warnings.push(message.text());
  });
  await page.goto("/examples/silent-night/");
  await page.waitForTimeout(3000); // reading the page would count as an input
  expect(warnings).toEqual([]);
  await page.keyboard.press("Space");
  await hears(page, "harp");
});

test("the factory plays its own music box, its Colonel his own march, and the hut its few players", async ({
  page,
}) => {
  const playing = () => page.evaluate(() => [window.sound.night, window.sound.mood]);
  await hutWith(page, '{"crumbs":5,"nights":"factory","met":4}');
  expect(await playing()).toEqual([0, "home"]);
  await hears(page, "harp", "pad");
  await go(page);
  await expect.poll(playing).toEqual([nth("factory"), "calm"]);
  await hears(page, "glock", "bassoon", "perc");
  expect(await band(page)).not.toContain("pad"); // the hut's strings have stopped
  await wake(page);
  await expect.poll(playing).toEqual([nth("factory"), "boss"]);
  await hears(page, "trumpet", "tuba", "glock");
});

test("the loudest note a player can strike logs no warning", async ({ page }) => {
  const warned: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "warning") warned.push(message.text());
  });
  await hutWith(page, '{"crumbs":5,"nights":"factory","met":4}');
  await go(page);
  await page.evaluate(() => (Math.random = () => 0.999)); // every note as hard as it comes; set sooner, the game does not start
  await wake(page);
  await expect.poll(() => mood(page)).toBe("boss");
  await page.waitForTimeout(6000);
  expect(warned).toEqual([]);
});
