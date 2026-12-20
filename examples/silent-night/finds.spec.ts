import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { open, shot } from "./steps";
import type { NightScene } from "./night/scene";
import type { SackScene } from "./night/sack";

/** A first night without bumps, cards, cookies or new grumps. */
async function calm(page: Page) {
  await open(page);
  await page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    n.safe = n.cookies.wait = n.spawnIn = n.marchIn = 1e9;
    n.joy = -Infinity;
    n.horde.alive.fill(0);
    n.horde.count = 0;
  });
}

test("the great bell, rung by walking into it, rolls a golden wave that calms the grumps it passes", async ({
  page,
}, info) => {
  await calm(page);
  await page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    for (let k = 0; k < 24; k++)
      n.horde.spawnAt(n.wichtel.x + Math.cos(k) * (70 + 5 * k), n.wichtel.y + Math.sin(k) * (50 + 3 * k));
    Object.assign(n.finds, { bellX: n.wichtel.x + 40, bellY: n.wichtel.y, bellFor: 25 });
  });
  await page.waitForTimeout(200);
  await shot(page, info, "bell-lying");
  await page.keyboard.down("ArrowRight");
  await page.waitForFunction(
    () => (window.game.scene.getScene("night") as NightScene).night.finds.wave < 200,
  );
  await page.keyboard.up("ArrowRight");
  await page.waitForTimeout(120);
  await shot(page, info, "bell-wave");
  await page.waitForFunction(() => {
    const { finds, horde } = (window.game.scene.getScene("night") as NightScene).night;
    return finds.wave >= 360 && !Array.from(horde.alive).some((_, i) => horde.grumpy(i));
  });
});

for (const [width, height] of [
  [1280, 720],
  [390, 844],
])
  test.describe(`at ${width}x${height}`, () => {
    test.use({ viewport: { width, height } });

    test("a golden grump leaves Santa's sack; opened, five prizes stop one by one inside the view, and a tap goes back to the night", async ({
      page,
    }, info) => {
      await calm(page);
      await page.evaluate(() => {
        const { night: n } = window.game.scene.getScene("night") as NightScene;
        n.finds.golden = n.horde.spawnAt(n.wichtel.x + 50, n.wichtel.y, 9); // GOLDEN
      });
      await page.waitForTimeout(200);
      await shot(page, info, `golden-grump-${width}`);
      await page.evaluate(() => {
        const { night: n } = window.game.scene.getScene("night") as NightScene;
        n.horde.hit(n.finds.golden, 1e3);
      });
      await page.waitForFunction(() => (window.game.scene.getScene("night") as NightScene).night.finds.sack);
      await page.waitForTimeout(100);
      await shot(page, info, `sack-lying-${width}`);
      await page.evaluate(() => {
        const { finds } = (window.game.scene.getScene("night") as NightScene).night;
        // the richest sack: five, whatever the dice say
        for (const upgrade of ["count", "power", "quick", "cane"] as const)
          finds.prizes.push({ upgrade, tier: 1 });
        finds.prizes.push({ upgrade: "lights", tier: 1 });
      });
      await page.waitForFunction(() => window.game.scene.isActive("sack"));
      await page.waitForTimeout(700);
      await shot(page, info, `sack-rolling-${width}`);
      await page.waitForFunction(() => (window.game.scene.getScene("sack") as SackScene).stopped === 5);
      await page.waitForTimeout(400);
      await shot(page, info, `sack-open-${width}`);
      const inside = await page.evaluate(() => {
        const { names, icons, scale } = window.game.scene.getScene("sack") as SackScene;
        return [...names, ...icons].every((o) => {
          const b = o.getBounds();
          return b.left >= 0 && b.right <= scale.width && b.bottom <= scale.height;
        });
      });
      expect(inside).toBe(true);
      await page.mouse.click(width / 2, height / 2);
      await page.waitForFunction(
        () => window.game.scene.isActive("night") && !window.game.scene.isActive("sack"),
      );
    });
  });

test("Escape opens the menu over the sack, and Continue goes back to it", async ({ page }) => {
  await calm(page);
  await page.evaluate(() => {
    const { finds } = (window.game.scene.getScene("night") as NightScene).night;
    finds.prizes.push({ upgrade: "count", tier: 1 });
  });
  await page.waitForFunction(() => window.game.scene.isActive("sack"));
  await page.waitForTimeout(500);
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => window.game.scene.isActive("menu"));
  await page.waitForTimeout(500);
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => window.game.scene.isActive("sack") && !window.game.scene.isActive("menu"));
});
