import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { hutWith, shot } from "./steps";
import type { EndingScene } from "./night/ending";

/** Every text the hut shows. */
const texts = (page: Page) =>
  page.evaluate(() =>
    window.game.scene.getScene("home").children.list.flatMap(function all(o): string[] {
      if ("list" in o) return (o.list as Phaser.GameObjects.GameObject[]).flatMap(all);
      return "text" in o ? [String(o.text)] : [];
    }),
  );

test("with night 5 won, E in the hut plays the ending's five beats, then the credits", async ({
  page,
}, info) => {
  await hutWith(page, '{"crumbs":1,"nights":5,"met":5}');
  expect(await texts(page)).toContain("E: ending");
  await page.keyboard.press("e");
  await page.waitForFunction(() => window.game.scene.isActive("ending"));
  // each caption the scene shows, recorded as it changes
  await page.evaluate(() => {
    const seen: string[] = [];
    Object.assign(window, { seen });
    setInterval(() => {
      const scene = window.game.scene.getScene("ending") as EndingScene;
      const now = scene.caption.text;
      if (window.game.scene.isActive("ending") && seen.at(-1) !== now) seen.push(now);
    }, 20);
  });
  const shown = () => page.evaluate(() => (window as unknown as { seen: string[] }).seen.length);
  for (let beat = 1; beat <= 5; beat++) {
    await expect.poll(shown).toBeGreaterThanOrEqual(beat);
    await page.waitForTimeout(1500); // into the beat's animation, before it moves on by itself
    await shot(page, info, `ending-${beat}`);
    if ((await shown()) === beat && beat < 5) await page.keyboard.press("Space");
  }
  await expect
    .poll(
      async () => {
        await page.keyboard.press("Space");
        return page.evaluate(() => window.game.scene.isActive("credits"));
      },
      { intervals: [400] },
    )
    .toBe(true);
  expect(await page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toEqual([
    "The King's snow globe cracks. He smiles!",
    "Santa steps out, laughing.",
    "Aino, Eetu, Lumi and Tähti climb aboard.",
    "A present lands at the Wichtel's door.",
    "Christmas Eve in Lapland. Silent night.",
  ]);
});

test("before night 5 is won, the hut offers no ending", async ({ page }) => {
  await hutWith(page, '{"crumbs":1,"nights":4,"met":4}');
  expect(await texts(page)).toContain("C: credits"); // a control: the search finds the hut's links
  expect(await texts(page)).not.toContain("E: ending");
  await page.keyboard.press("e");
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.game.scene.isActive("ending"))).toBe(false);
});
