import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { go, hut, open, shot, shown, sleepWith } from "./steps";
import type { HomeScene } from "./home/scene";

const tonight = (page: Page) =>
  page.evaluate(() => (window.game.scene.getScene("home") as HomeScene).tonight.text);

test("the hut shows +N tonight above the total, which counts up to it", async ({ page }, info) => {
  await page.goto("/examples/silent-night/");
  await page.evaluate(() => localStorage.setItem("silent-night", '{"crumbs":40,"places":{}}'));
  await page.reload();
  await hut(page);
  expect(await tonight(page)).toBe(""); // no night played yet
  await go(page);
  const counted = page.evaluate(
    () =>
      new Promise<string[]>((resolve) => {
        const seen: string[] = [];
        let since = 0;
        const look = () => {
          if (!window.game.scene.isActive("home")) return;
          since ||= performance.now();
          seen.push((window.game.scene.getScene("home") as HomeScene).count.text);
          if (performance.now() - since < 1200) return;
          window.game.events.off("postrender", look);
          resolve(seen);
        };
        window.game.events.on("postrender", look);
      }),
  );
  expect(await sleepWith(page, 30)).toBe(70);
  await page.waitForTimeout(250);
  await shot(page, info, "tonight-counting");
  const totals = (await counted).map((text) => parseInt(text, 10));
  expect(await tonight(page)).toBe("+30 tonight");
  expect(totals[0]).toBeLessThan(50);
  expect(totals.at(-1)).toBe(70);
  expect(totals).toEqual([...totals].sort((a, b) => a - b)); // only up
  expect(new Set(totals).size).toBeGreaterThan(3); // counted, not jumped
  await shot(page, info, "tonight-counted");
});

test("the hut's door glows candle yellow and the Wichtel steps through it to the night map", async ({
  page,
}, info) => {
  await page.goto("/examples/silent-night/");
  await page.evaluate(() => localStorage.setItem("silent-night", '{"crumbs":12,"places":{}}'));
  await page.reload();
  await hut(page);
  await page.waitForTimeout(800); // the hut ignores keys for a moment
  const door = () =>
    page.evaluate(() => {
      const { glow, wichtel } = window.game.scene.getScene("home") as HomeScene;
      return [glow.alpha, wichtel.x, wichtel.alpha];
    });
  expect(await door()).toEqual([0, 31, 1]); // before the key: beside the door, which is dark
  const leaving = page.evaluate(
    () =>
      new Promise<[number, number, number][]>((resolve) => {
        const home = window.game.scene.getScene("home") as HomeScene;
        const seen: [number, number, number][] = [];
        const look = () => {
          if (!window.game.scene.isActive("home")) {
            window.game.events.off("postrender", look);
            resolve(seen);
            return;
          }
          seen.push([home.glow.alpha, home.wichtel.x, home.wichtel.alpha]);
        };
        window.game.events.on("postrender", look);
      }),
  );
  await page.keyboard.press("Space");
  await page.keyboard.press("c"); // the credits wait: he is on his way out
  await page.waitForTimeout(250); // lit, and he is on his way
  await shot(page, info, "door-glow");
  const seen = await leaving;
  expect(Math.max(...seen.map(([glow]) => glow))).toBe(1);
  expect(Math.min(...seen.map(([, x]) => x))).toBe(-4); // the door's middle
  expect(seen.at(-1)?.[2]).toBe(0); // through it
  await page.waitForFunction(() => window.game.scene.isActive("map"));
  expect(await page.evaluate(() => window.game.scene.isActive("credits"))).toBe(false);
});

test("the end screen fades out and the hut fades in", async ({ page }, info) => {
  await open(page);
  const fades = page.evaluate(
    () =>
      new Promise<[number, number][]>((resolve) => {
        // how dark a scene's camera fade draws it, 0 to 1, or -1 while the scene is not running
        const fade = (key: string) => {
          if (!window.game.scene.isActive(key)) return -1;
          const { isRunning, isComplete, direction, progress } =
            window.game.scene.getScene(key).cameras.main.fadeEffect;
          if (!isRunning && !isComplete) return 0;
          return direction ? progress : 1 - progress; // direction: true fades out
        };
        const seen: [number, number][] = [];
        let since = 0;
        const look = () => {
          const [sleepy, home] = [fade("sleepy"), fade("home")];
          if (sleepy < 0 && home < 0) return;
          seen.push([sleepy, home]);
          if (home >= 0) since ||= performance.now();
          if (!since || performance.now() - since < 800) return;
          window.game.events.off("postrender", look);
          resolve(seen);
        };
        window.game.events.on("postrender", look);
      }),
  );
  await sleepWith(page, 3);
  await shot(page, info, "hut-fading-in");
  const seen = await fades;
  const out = seen.filter(([sleepy]) => sleepy >= 0).map(([sleepy]) => sleepy);
  const into = seen.filter(([, home]) => home >= 0).map(([, home]) => home);
  expect(out.some((a) => a > 0 && a < 1)).toBe(true); // the end screen darkens over frames
  expect(out.at(-1)).toBe(1); // to the dim's colour before the hut starts
  expect(into[0]).toBeGreaterThan(0.5); // the hut starts dark
  expect(into.some((a) => a > 0 && a < 1)).toBe(true);
  expect(into.at(-1)).toBe(0); // and clears
});

test("back from the credits, the hut does not count the night again", async ({ page }) => {
  await open(page);
  await sleepWith(page, 5);
  expect(await tonight(page)).toBe("+5 tonight");
  await page.waitForTimeout(800); // the hut ignores keys for a moment
  await page.keyboard.press("c");
  await page.waitForFunction(() => window.game.scene.isActive("credits"));
  await page.waitForTimeout(800); // so do the credits
  await page.keyboard.press("Space");
  await page.waitForFunction(() => window.game.scene.isActive("home"));
  expect(await tonight(page)).toBe("");
  expect(await shown(page)).toBe(5);
});
