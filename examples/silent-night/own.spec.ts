import { expect, test, type Page } from "@playwright/test";
import "../../tests/game";
import { go, hutWith, open, shot } from "./steps";
import { AIM_FROM } from "./night/acts";
import { CHARGER, ICER, JUMPER, POP, SHOOTER, THROW } from "./night/horde";
import type { NightScene } from "./night/scene";
import { nth } from "./home/nights";

/** Night `played` with three grumps of `kind`, of rising toughness, about a Wichtel nothing bumps; no other comes. */
async function meet(page: Page, played: number, kind: number, away: number) {
  if (played === 0) await open(page);
  else {
    await hutWith(page, `{"crumbs":5,"nights":${played},"met":${played}}`);
    await go(page);
  }
  await page.evaluate(
    ([kind, away]) => {
      const { night: n } = window.game.scene.getScene("night") as NightScene;
      n.horde.alive.fill(0);
      n.horde.count = 0;
      n.spawnIn = n.marchIn = n.cookies.wait = Infinity;
      n.joy = -Infinity;
      n.safe = 1e9;
      for (const [k, angle] of [0.3, 2.6, 4.4].entries()) {
        n.horde.tough = 12 * k;
        n.horde.spawnAt(n.wichtel.x + Math.cos(angle) * away, n.wichtel.y + Math.sin(angle) * away, kind);
      }
    },
    [kind, away] as const,
  );
}

/** How many images on the night whose texture starts with `prefix` are shown. */
const count = (page: Page, prefix: string) =>
  page.evaluate(
    (prefix) =>
      window.game.scene
        .getScene("night")
        .children.list.map((o) => o as Phaser.GameObjects.Image)
        .filter((o) => o.visible && o.texture?.key.startsWith(prefix)).length,
    prefix,
  );

for (const [name, played, kind, away, warning, sent] of [
  ["jumper", 0, JUMPER, 90, "landing", "jumper-0-3"],
  ["charger", 1, CHARGER, AIM_FROM - 5, "aim", "aim"],
  ["shooter", nth("factory"), SHOOTER, POP - 5, "shooter-0-2", "popcork"],
  ["icer", nth("castle"), ICER, THROW - 5, "icer-0-2", "slick"],
] as const)
  test(`night ${played + 1}'s ${name} shows its warning, then what it does`, async ({ page }, info) => {
    await meet(page, played, kind, away);
    await expect.poll(() => count(page, warning), { intervals: [50] }).toBeGreaterThan(0);
    await shot(page, info, `${name}-warns`);
    if (sent === warning)
      await expect.poll(() => count(page, sent), { intervals: [50] }).toBe(0); // its line goes as it dashes
    else await expect.poll(() => count(page, sent), { intervals: [50] }).toBeGreaterThan(0);
    await shot(page, info, `${name}-acts`);
  });
