import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { NIGHTS, nth } from "./home/nights";
import { go, hutWith, shot, stashed, wake } from "./steps";
import type { NightScene } from "./night/scene";
import type { EndingScene } from "./night/ending";
import type { King } from "./night/king";

/** The ice castle, from a save with `nights` won: the map chooses it first. No grump comes, no cookie flies. */
async function castle(page: Page, nights: number) {
  await hutWith(page, `{"crumbs":5,"nights":${nights},"met":5}`);
  await go(page);
  expect(
    await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.place.ground),
  ).toBe("castle");
  await page.evaluate(() => {
    const { night } = window.game.scene.getScene("night") as NightScene;
    night.horde.alive.fill(0);
    night.horde.count = 0;
    night.spawnIn = night.marchIn = Infinity;
    night.cookies.wait = Infinity; // only the test takes his grump points
  });
}

/** Pacifies the awake King at once, whatever his bar must still keep. */
const pacify = (page: Page) =>
  page.evaluate(() => {
    const { horde, general } = (window.game.scene.getScene("night") as NightScene).night;
    horde.least = 0;
    horde.hit(general.slot, horde.grump[general.slot]);
  });

test("after the 4th delivery the Humbug King wakes and passes through all three phases, each with its attack", async ({
  page,
}, info) => {
  await castle(page, nth("castle"));
  await wake(page);
  await page.waitForTimeout(300); // his name pops in
  await shot(page, info, "castle-king-wakes");
  expect(
    await page.evaluate(() => (window.game.scene.getScene("night") as NightScene).night.general.name),
  ).toBe("Humbug King");
  /** What phase `phase`'s first attack sends, with his bar down to `share` and him stood in reach of the Wichtel. */
  const attack = async (phase: number, share: number) => {
    await page.evaluate((share) => {
      const { horde, general, wichtel } = (window.game.scene.getScene("night") as NightScene).night;
      horde.grump[general.slot] = Math.floor(horde.full[general.slot] * share);
      horde.x[general.slot] = wichtel.x + 90;
      horde.y[general.slot] = wichtel.y;
    }, share);
    const seen = { shout: false, charge: false, balls: false, notes: false };
    await expect
      .poll(
        async () => {
          const now = await page.evaluate(() => {
            const { general, horde, wichtel } = (window.game.scene.getScene("night") as NightScene).night;
            if (general.state === "march") horde.x[general.slot] = wichtel.x + 90; // he never walks off
            return {
              state: general.state,
              phase: (general as King).phase,
              balls: general.lobs.land.some((l) => l > 0),
              notes: general.notes.life.some((l) => l > 0),
            };
          });
          if (now.phase !== phase) return seen;
          if (now.state === "shout" && !seen.shout) await shot(page, info, `castle-king-shout-${phase}`);
          if (now.state === "charge" && !seen.charge) await shot(page, info, `castle-king-phase-${phase}`);
          seen.shout ||= now.state === "shout";
          seen.charge ||= now.state === "charge";
          seen.balls ||= now.balls;
          seen.notes ||= now.notes;
          return seen;
        },
        { timeout: 20_000, intervals: [50] },
      )
      .toEqual({ shout: phase > 1, charge: true, balls: phase > 1, notes: phase > 2 });
  };
  await attack(1, 1);
  await attack(2, 0.6);
  await attack(3, 0.3);
});

test("the first win of the castle plays the ending, and saves the night won", async ({ page }, info) => {
  await castle(page, nth("castle"));
  await wake(page);
  await pacify(page);
  await page.waitForTimeout(600); // he turns pink and smiles
  await shot(page, info, "castle-king-smiles");
  await page.waitForFunction(
    () => window.game.scene.isActive("ending") || window.game.scene.isActive("won"),
    undefined,
    { timeout: 10_000 },
  );
  expect(await page.evaluate(() => window.game.scene.isActive("ending"))).toBe(true);
  expect(await page.evaluate(() => (window.game.scene.getScene("ending") as EndingScene).caption.text)).toBe(
    "The King's snow globe cracks. He smiles!",
  );
  expect((await stashed(page)).won).toBe((1 << NIGHTS.length) - 1);
});

test("a replayed castle win shows the win card, not the ending", async ({ page }, info) => {
  await castle(page, NIGHTS.length);
  await wake(page);
  await pacify(page);
  await page.waitForFunction(
    () => window.game.scene.isActive("ending") || window.game.scene.isActive("won"),
    undefined,
    { timeout: 10_000 },
  );
  expect(await page.evaluate(() => window.game.scene.isActive("ending"))).toBe(false);
  expect(await page.evaluate(() => window.game.scene.isActive("won"))).toBe(true);
  await shot(page, info, "castle-replay-won");
});
