import { expect, test } from "@playwright/test";
import "../../tests/game";
import { go, hutWith, open, shot, wake } from "./steps";
import type { HomeScene } from "./home/scene";
import type { NightScene } from "./night/scene";
import { DELIVERIES } from "./night/chimneys";

test("after the last delivery the General telegraphs, charges and stands open, and pacifying him wins the night", async ({
  page,
}) => {
  await open(page);
  await page.evaluate((delivered) => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.safe = 1e9; // bumps stay out of this rule
    night.joy = -Infinity; // so do level-ups
    night.chimney.delivered = delivered;
  }, DELIVERIES);
  const seen: string[] = [];
  await expect
    .poll(
      async () => {
        const state = await page.evaluate(
          () => (window.game.scene.getScene("night") as NightScene).night.general.state,
        );
        if (seen.at(-1) !== state) seen.push(state);
        return seen.join(" ");
      },
      { timeout: 20_000, intervals: [50] },
    )
    .toContain("telegraph charge open");
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    const { horde, general } = night;
    night.dropped.drop(night.wichtel.x + 400, night.wichtel.y); // left in the snow: the win brings it home
    night.crumbs += 11; // so the kept crumbs below can't pass as 0 = 0
    horde.least = 0; // past his shortest fight
    horde.hit(general.slot, horde.grump[general.slot]); // a crowd would keep every cookie off him
  });
  await page.waitForFunction(() => (window.game.scene.getScene("night") as NightScene).night.won);
  await page.waitForFunction(() => window.game.scene.isActive("won"));
  await page.waitForTimeout(800); // the won screen ignores keys for a moment
  await page.keyboard.press("Space");
  await page.waitForFunction(() => window.game.scene.isActive("home"));
  // a won night keeps its crumbs too
  expect(await page.evaluate(() => (window.game.scene.getScene("home") as HomeScene).stash.crumbs)).toBe(
    await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.crumbs),
  );
});

test("on a 120 Hz display his charge kicks up as many snow puffs as at 60 Hz", async ({ page }) => {
  await open(page);
  await wake(page);
  const puffs = await page.evaluate(() => {
    const scene = window.game.scene.getScene("night") as NightScene;
    scene.scene.pause(); // this test draws the frames itself
    const { boss } = scene as unknown as {
      boss: {
        draw: (n: NightScene["night"], time: number, top: number) => void;
        snow: { emitParticleAt: () => void };
      };
    };
    const { night } = scene;
    const { general, horde } = night;
    general.state = "charge";
    let count = 0;
    boss.snow.emitParticleAt = () => {
      count++;
    };
    for (let f = 0; f < 120; f++) {
      if (f % 2 === 0) horde.x[general.slot] += 3; // the night steps at 60 Hz: he moves every other frame
      boss.draw(night, 10 + f / 120, 0);
    }
    return count;
  });
  expect(puffs).toBeGreaterThanOrEqual(38); // PUFFS a second
});

test("the edge arrow points to the General while he is off screen", async ({ page }) => {
  await open(page);
  await wake(page);
  await page.evaluate(() => {
    const { wichtel: w, horde, general, ring } = (window.game.scene.getScene("night") as NightScene).night;
    horde.x[general.slot] = w.x + ring; // beside him: from a corner he is in view after 1.6 s
    horde.y[general.slot] = w.y;
  });
  const pointing = () =>
    page.evaluate(() =>
      window.game.scene.getScene("night").children.list.some((o) => {
        const image = o as Phaser.GameObjects.Image;
        return image.visible && image.texture?.key.startsWith("arrow");
      }),
    );
  await expect.poll(pointing).toBe(true);
  await page.evaluate(() => {
    const { wichtel, horde, general } = (window.game.scene.getScene("night") as NightScene).night;
    horde.x[general.slot] = wichtel.x + 60;
    horde.y[general.slot] = wichtel.y;
  });
  await expect.poll(pointing).toBe(false);
});

test.describe("on a view no higher than the design", () => {
  test.use({ viewport: { width: 960, height: 540 } });

  test("the head of a boss who stands over the Wichtel shows under the strip", async ({ page }, info) => {
    await hutWith(page, '{"crumbs":5,"nights":"castle","met":5}');
    await go(page);
    await wake(page);
    await page.evaluate(() => {
      const { night: n } = window.game.scene.getScene("night") as NightScene;
      n.horde.x[n.general.slot] = n.wichtel.x;
      n.horde.y[n.general.slot] = n.wichtel.y - 80;
      n.general.state = "open"; // he stands
      n.general.time = 60;
    });
    const clear = () =>
      page.evaluate(() => {
        const scene = window.game.scene.getScene("night") as NightScene;
        const { general, horde } = scene.night;
        const king = (scene.children.list as Phaser.GameObjects.Image[]).find(
          (o) => o.visible && o.texture?.key.startsWith("king-") && Math.abs(o.x - horde.x[general.slot]) < 2,
        );
        if (!king) return -Infinity; // not drawn yet
        const strip = scene.hud.strip.getBounds();
        return king.getBounds().top - scene.cameras.main.scrollY - strip.bottom;
      });
    await expect.poll(clear).toBeGreaterThanOrEqual(0);
    await shot(page, info, "crown");
  });
});
