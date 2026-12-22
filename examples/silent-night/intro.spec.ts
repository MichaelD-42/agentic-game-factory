import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { shot } from "./steps";
import type { IntroScene } from "./night/intro";

const caption = (page: Page) =>
  page.evaluate(() => (window.game.scene.getScene("intro") as IntroScene).caption.text);

/** The King's texture key and every stage actor's. */
const cast = (page: Page) =>
  page.evaluate(() => {
    const scene = window.game.scene.getScene("intro") as IntroScene;
    const stage = scene.children.list.filter((o) => "list" in o).at(-1) as Phaser.GameObjects.Container;
    const keys = (stage.list as Phaser.GameObjects.Image[])
      .filter((o) => o.type === "Image") // not the hearts' and sparks' own layer
      .map((o) => o.texture.key);
    return { king: scene.king.texture.key, keys };
  });

test("the intro's Humbug King is the kings.ts sprite in beats 2 to 4, with no crown", async ({
  page,
}, info) => {
  await page.goto("/examples/silent-night/");
  await page.waitForFunction(() => window.game?.scene.isActive("menu"));
  await page.waitForTimeout(400); // the menu ignores keys for a moment
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter"); // Merry
  await page.waitForFunction(() => window.game.scene.isActive("intro"));
  await page.waitForTimeout(400); // and so does the story
  const captions = ["Then the Humbug King came", "He trapped Santa's joy", "...and Santa's elves"];
  for (const [k, line] of captions.entries()) {
    if (!(await caption(page)).startsWith(line)) await page.keyboard.press("Space");
    await expect.poll(() => caption(page)).toContain(line);
    await page.waitForTimeout([900, 2200, 2000][k]); // mid-stride in beats 2 and 4, the star in the glass in beat 3
    const { king, keys } = await cast(page);
    expect(king).toMatch(/^king/);
    expect(keys).not.toContain("humbug-0-0-0");
    expect(keys).not.toContain("crown");
    await shot(page, info, `intro-${k + 2}`);
  }
});

test("the intro's Humbug King bobs while he stands, in beats 2 to 4", async ({ page }) => {
  await page.goto("/examples/silent-night/");
  await page.waitForFunction(() => window.game?.scene.isActive("menu"));
  const heights = await page.evaluate(async () => {
    const seen: Record<string, number[]> = {};
    window.game.scene.stop("menu").start("intro");
    const scene = window.game.scene.getScene("intro") as IntroScene;
    await new Promise<void>((done) => {
      const look = () => {
        if (!scene.scene.isActive()) return;
        const { king, caption } = scene;
        if (caption.text.startsWith("Calm")) {
          window.game.events.off("poststep", look);
          done();
        } else if (king.visible && king.texture.key === "king") (seen[caption.text] ??= []).push(king.y);
      };
      window.game.events.on("poststep", look);
    });
    return Object.values(seen).map((ys) => Math.max(...ys) - Math.min(...ys));
  });
  expect(heights).toHaveLength(3);
  for (const height of heights) expect(height).toBeGreaterThan(0.9);
});
