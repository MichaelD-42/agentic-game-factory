import { expect, test } from "@playwright/test";
import "../../tests/game";
import { go, hutWith, shot, wake } from "./steps";
import { COCOA } from "./night/night";
import type { NightScene } from "./night/scene";

// With both cocoa tiers bought, the strip is at its widest: eight mugs.
for (const [width, height] of [
  [1920, 1080],
  [667, 375],
  [390, 844],
  [320, 568],
])
  test(`on ${width}x${height} the strip stands top centre, whole and clear of the icons, and a lost mug shows over him for a moment`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height });
    await hutWith(page, '{"crumbs":0,"nights":1,"met":1,"perks":{"cocoa":2}}');
    await go(page);
    await page.waitForTimeout(400);
    const look = () =>
      page.evaluate(() => {
        const { hud, speaker, shaker, pauser, scale, night } = window.game.scene.getScene(
          "night",
        ) as NightScene;
        const b = hud.strip.getBounds();
        const icons = [speaker, shaker, pauser].map(({ icon }) => icon.getBounds());
        return {
          middle: Math.abs(b.centerX - scale.width / 2) <= 1,
          whole: b.left >= 0 && b.right <= scale.width && b.top >= 0,
          clear: icons.every((i) => i.left - 4 >= b.right || i.bottom + 4 <= b.top),
          cocoa: night.cocoa,
          full: (hud.mugs.row.list as Phaser.GameObjects.Image[]).filter((m) => m.texture.key === "mug-big")
            .length,
          over: hud.mugs.over.visible,
        };
      });
    expect(await look()).toEqual({
      middle: true,
      whole: true,
      clear: true,
      cocoa: COCOA + 2,
      full: COCOA + 2,
      over: false,
    });
    await page.evaluate(() => {
      const { night } = window.game.scene.getScene("night") as NightScene;
      night.horde.spawnAt(night.wichtel.x, night.wichtel.y);
    });
    await expect.poll(async () => (await look()).over).toBe(true);
    await page.evaluate(() => {
      (window.game.scene.getScene("night") as NightScene).night.safe = 1e9;
    });
    await page.waitForTimeout(950);
    await shot(page, info, `hud-${width}x${height}`);
    expect(await look()).toMatchObject({ cocoa: COCOA + 1, full: COCOA + 1, over: true });
    await expect.poll(async () => (await look()).over).toBe(false);
  });

test("the King who warns from right above him shows through the strip, his ! under it", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await hutWith(page, '{"crumbs":5,"nights":"castle","met":5}');
  await go(page);
  await wake(page);
  await page.evaluate(() => {
    const { night: n } = window.game.scene.getScene("night") as NightScene;
    n.spawnIn = Infinity;
    n.cookies.wait = 1e9;
    n.horde.x[n.general.slot] = n.wichtel.x;
    n.horde.y[n.general.slot] = n.wichtel.y - 90;
  });
  const look = () =>
    page.evaluate(() => {
      const { hud, boss, cameras } = window.game.scene.getScene("night") as NightScene;
      const under = boss.mark.getBounds().top - cameras.main.scrollY - hud.strip.getBounds().bottom;
      return { warns: boss.mark.visible, thin: hud.strip.alpha < 1, clear: under >= 0 };
    });
  await expect.poll(look).toEqual({ warns: true, thin: true, clear: true });
  await page.waitForTimeout(450);
  await shot(page, info, "boss-above");
});
