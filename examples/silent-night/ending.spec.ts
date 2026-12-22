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

test("with the castle won, E in the hut plays the ending's five beats, then the credits", async ({
  page,
}, info) => {
  await hutWith(page, '{"crumbs":1,"nights":"all","met":6}');
  expect(await texts(page)).toContain("Ending");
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
    "The five elves climb aboard.",
    "A present lands at the Wichtel's door.",
    "Christmas Eve in Lapland. Silent night.",
  ]);
});

test("before the castle is won, the hut offers no ending", async ({ page }) => {
  await hutWith(page, '{"crumbs":1,"nights":"castle","met":5}');
  expect(await texts(page)).toContain("Credits"); // a control: the search finds the hut's signs
  expect(await texts(page)).not.toContain("Ending");
  await page.keyboard.press("e");
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.game.scene.isActive("ending"))).toBe(false);
});
