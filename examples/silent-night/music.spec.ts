import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { go, hutWith, open, wake, win } from "./steps";
import type { NightScene } from "./night/scene";
import { DELIVERIES } from "./night/chimneys";

const mood = (page: Page) => page.evaluate(() => window.sound.mood);

/** The instruments that start a note within 2 s: at least a bar of either piece. */
async function band(page: Page) {
  await page.waitForTimeout(500); // the last mood's notes are scheduled 0.2 s ahead
  const before = await page.evaluate(() => ({ ...window.sound.notes }));
  await page.waitForTimeout(2000);
  const after = await page.evaluate(() => ({ ...window.sound.notes }));
  return (Object.keys(after) as (keyof typeof after)[]).filter((name) => after[name] > before[name]);
}

test("the music gains a layer for the last delivery, changes for the General and stops at the win", async ({
  page,
}) => {
  const broken: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("Error loading buffer")) broken.push(message.text());
  });
  await open(page);
  await expect.poll(() => mood(page)).toBe("calm");
  expect(await band(page)).toEqual(["kantele", "harp"]);
  await page.evaluate((delivered) => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.safe = 1e9;
    night.joy = -Infinity;
    night.chimney.delivered = delivered;
  }, DELIVERIES - 1);
  await expect.poll(() => mood(page)).toBe("late");
  expect(await band(page)).toEqual(["kantele", "harp", "glock", "kit"]);
  await page.evaluate(() => {
    (window.game.scene.getScene("night") as NightScene).night.chimney.delivered = 4;
  });
  await expect.poll(() => mood(page)).toBe("boss");
  expect(await band(page)).toEqual(["kantele", "harp", "kit"]);
  await win(page);
  expect(await mood(page)).toBe("quiet");
  expect(await band(page)).toEqual([]);
  expect(broken).toEqual([]);
});

test("a crowd builds the music's tension, and a delivery releases it", async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.safe = 1e9;
    night.joy = -Infinity;
    night.cocoa = 1;
    night.cookies.wait = 1e9; // the crowd stays grumpy
    for (let i = 0; i < 20; i++) night.horde.spawnAt(night.wichtel.x + 30 + i, night.wichtel.y);
  });
  await expect.poll(() => page.evaluate(() => window.sound.tension), { timeout: 15000 }).toBeGreaterThan(2);
  expect(await band(page)).toEqual(["kantele", "harp", "kit"]); // the heartbeat
  await page.evaluate(() => {
    (window.game.scene.getScene("night") as NightScene).night.cheer = 1;
  });
  await expect.poll(() => page.evaluate(() => window.sound.tension)).toBe(0);
  expect(await band(page)).toEqual(["kantele", "harp", "glock"]); // the relief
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
  expect(await band(page)).toContain("kantele");
});

test("night 4 plays its own music box, its Colonel his own march, and the hut its waltz", async ({
  page,
}) => {
  const playing = () => page.evaluate(() => [window.sound.night, window.sound.mood]);
  await hutWith(page, '{"crumbs":5,"nights":3,"met":3}');
  expect(await playing()).toEqual([0, "calm"]);
  await go(page);
  await expect.poll(playing).toEqual([3, "calm"]);
  expect(await band(page)).toEqual(["harp", "glock"]); // the waltz's kantele has stopped
  await wake(page);
  await expect.poll(playing).toEqual([3, "boss"]);
  expect(await band(page)).toEqual(["harp", "glock", "kit"]);
});
