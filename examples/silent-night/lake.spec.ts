import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { go, hutWith, shot, wake } from "./steps";
import type { NightScene } from "./night/scene";
import { SNOWBALLER, THROW } from "./night/horde";

/** Night 3, the frozen lake, from a save with nights 1 and 2 won: the map chooses it first. No grump comes. */
async function lake(page: Page) {
  await hutWith(page, '{"crumbs":5,"nights":2,"met":2}');
  await go(page);
  expect(await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).played)).toBe(2);
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.horde.alive.fill(0);
    night.horde.count = 0;
    night.spawnIn = night.marchIn = Infinity;
    night.joy = -Infinity; // level-ups stay out of these rules
  });
}

/** Puts the Wichtel on a spot of ice, or of snow, with the same 60 px all round, so a slide stays on it. */
const stand = (page: Page, ice: boolean) =>
  page.evaluate((ice) => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    const { wichtel: w, place } = night;
    for (let y = w.y; y < w.y + 512; y += 8)
      for (let x = w.x; x < w.x + 512; x += 8) {
        let all = place.ice(x, y) === ice;
        for (let a = 0; a < 8 && all; a++)
          all = place.ice(x + 60 * Math.cos(a), y + 60 * Math.sin(a)) === ice;
        if (!all) continue;
        w.x = w.prevX = x;
        w.y = w.prevY = y;
        return;
      }
    throw new Error("no such spot");
  }, ice);

/** His speed in px/s over a few frames. */
const speed = (page: Page) =>
  page.evaluate(async () => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    const [x, clock] = [night.wichtel.x, night.clock];
    for (let k = 0; k < 6; k++) await new Promise((done) => requestAnimationFrame(done));
    return Math.abs(night.wichtel.x - x) / (night.clock - clock);
  });

test("on the lake's ice the Wichtel slides on 0.3 s after the keys are released; on its snow he stops", async ({
  page,
}, info) => {
  await lake(page);
  await page.evaluate(() => ((window.game.scene.getScene("night") as NightScene).night.safe = 1e9));
  await shot(page, info, "lake");
  for (const ice of [true, false]) {
    await stand(page, ice);
    await page.keyboard.down("ArrowRight");
    await page.waitForTimeout(1000);
    await page.keyboard.up("ArrowRight");
    await page.waitForTimeout(300);
    if (ice) expect(await speed(page)).toBeGreaterThan(0);
    else expect(await speed(page)).toBe(0);
  }
});

test("a snowball grump's snowball that lands on the Wichtel costs one mug", async ({ page }, info) => {
  await lake(page);
  const mugs = await page.evaluate(
    ([kind, away]) => {
      const { night } = window.game.scene.getScene("night") as NightScene;
      night.cookies.wait = 1e9; // or he is calmed before he throws
      night.horde.spawnAt(night.wichtel.x + away, night.wichtel.y, kind);
      return night.cocoa;
    },
    [SNOWBALLER, THROW] as const,
  );
  await page.waitForFunction(() =>
    (window.game.scene.getScene("night") as NightScene).night.throwers.lobs.land.some(
      (l) => l > 0 && l < 0.7,
    ),
  );
  await shot(page, info, "lake-snowball");
  await page.waitForFunction(
    (mugs) => (window.game.scene.getScene("night") as NightScene).night.cocoa < mugs,
    mugs,
  );
  expect(await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.cocoa)).toBe(
    mugs - 1,
  );
});

test("after the 4th delivery the Frost Grump wakes and passes through telegraph, attack and open", async ({
  page,
}, info) => {
  await lake(page);
  await wake(page);
  expect(
    await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.general.name),
  ).toBe("Frost Grump");
  const seen: string[] = [];
  let shotWarning = false;
  await expect
    .poll(
      async () => {
        const state = await page.evaluate(
          () => (window.game.scene.getScene("night") as NightScene).night.general.state,
        );
        if (seen.at(-1) !== state) seen.push(state);
        if (state === "telegraph" && !shotWarning) {
          shotWarning = true;
          await page.waitForTimeout(500); // his snowball held up over the three landing shadows
          await shot(page, info, "lake-frost-grump");
        }
        return seen.join(" ");
      },
      { timeout: 30_000, intervals: [50] },
    )
    .toContain("telegraph charge open");
});
